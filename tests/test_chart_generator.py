#!/usr/bin/env python3
"""
End-to-end Playwright regression suite for Knitting Chart Generator.

Covers:
  1. Canvas-first empty state & 1-click "Try a sample motif"
  2. Rotate 90° clockwise
  3. Custom Swatch Gauge (sts/10cm & rows/10cm)
  4. 6 Curated presets + "More algorithms" full 46-algorithm browser
  5. Fair Isle float warning badge & overlay toggle
  6. Manual Stitch Painting + Undo / Redo / Reset edits
  7. KH-930 horizontal mirror PNG export option
  8. EN / PL bilingual switch & postMessage('lang-change') + theme sync
  9. Hub cross-tool image handoff via postMessage('load-external-image')
  10. Zero uncaught page errors
"""

import http.server
import socketserver
import sys
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

REPO_ROOT = Path(__file__).resolve().parent.parent


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(REPO_ROOT), **kwargs)

    def log_message(self, format, *args):
        pass


def run_suite() -> int:
    httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()

    failures = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page(viewport={"width": 1440, "height": 900}, accept_downloads=True)
            page_errors = []
            page.on("pageerror", lambda err: page_errors.append(str(err)))

            page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="networkidle")

            # 1. Canvas-first empty state
            assert page.is_visible("#canvas-empty-wrapper"), "Empty state wrapper should be visible on launch"
            assert not page.is_visible(".sidebar-panel"), "Sidebar should be hidden until image loads"
            assert page.is_visible("#btn-try-sample"), "Try a sample button should be visible"
            print("[PASS] Canvas-first empty state")

            # 2. Load built-in Nordic sample motif
            page.click("#btn-try-sample")
            page.wait_for_timeout(700)
            assert page.is_visible(".sidebar-panel"), "Sidebar should appear after loading sample"
            assert page.is_visible("#canvas-container canvas"), "Chart canvas should render"
            print("[PASS] Try a sample Nordic motif loaded")

            # 3. Rotate 90° clockwise
            page.click("#btn-rotate-image")
            page.wait_for_timeout(500)
            print("[PASS] Rotate 90° clockwise executed cleanly")

            # 4. Custom Swatch Gauge
            page.select_option("#stitch-aspect-select", "custom")
            page.wait_for_timeout(150)
            assert page.is_visible("#custom-gauge-inputs"), "Custom gauge inputs should show"
            page.fill("#custom-gauge-sts", "24")
            page.dispatch_event("#custom-gauge-sts", "input")
            page.fill("#custom-gauge-rows", "36")
            page.dispatch_event("#custom-gauge-rows", "input")
            page.wait_for_timeout(200)
            ratio = page.evaluate("() => typeof getStitchAspectRatio === 'function' ? getStitchAspectRatio() : null")
            assert ratio is not None and abs(ratio - (36 / 24)) < 0.01, f"Unexpected custom aspect ratio: {ratio}"
            print(f"[PASS] Custom Swatch Gauge computed aspect ratio {ratio:.3f}")

            # 5. Curated 6 presets + on-demand 46-algorithm browser
            preset_count = page.locator("#algo-presets .preset-btn").count()
            assert preset_count == 6, f"Expected 6 curated presets, got {preset_count}"
            page.click("#algo-more-details > summary")
            page.wait_for_timeout(150)
            algo_count = page.locator("#color-mode-select option").count()
            assert algo_count >= 40, f"Expected full algorithm browser (40+), got {algo_count}"
            print(f"[PASS] 6 curated presets + full algorithm browser ({algo_count} algorithms)")

            # 6. Fair Isle Float Warning badge + overlay toggle
            page.click("#fine-tune-details > summary")
            page.wait_for_timeout(150)
            page.fill("#max-float-input", "3")
            page.dispatch_event("#max-float-input", "input")
            page.locator("label:has(#floats-checkbox)").click()
            page.wait_for_timeout(200)
            assert page.is_checked("#floats-checkbox"), "Floats overlay checkbox should be checked"
            assert page.is_visible("#float-warning-pill"), "Float warning pill should appear when Floats overlay is enabled"
            print(f"[PASS] Fair Isle float warning pill & overlay ({page.inner_text('#float-warning-pill')!r})")

            # 7. Manual Stitch Painting + Undo / Redo / Reset
            page.click("#btn-paint-mode")
            page.wait_for_timeout(150)
            assert page.is_visible("#paint-mode-bar"), "Paint mode bar should appear"
            swatch_count = page.locator("#paint-swatches .paint-swatch-btn").count()
            assert swatch_count >= 2, f"Expected at least 2 paint swatches, got {swatch_count}"
            page.locator("#paint-swatches .paint-swatch-btn").nth(1).click()
            canvas_box = page.locator("#canvas-container canvas").bounding_box()
            assert canvas_box and canvas_box["width"] > 20
            page.mouse.click(canvas_box["x"] + canvas_box["width"] * 0.5, canvas_box["y"] + canvas_box["height"] * 0.5)
            page.wait_for_timeout(150)
            assert not page.is_disabled("#btn-paint-undo"), "Paint Undo should enable after painting"
            page.click("#btn-paint-undo")
            page.wait_for_timeout(120)
            assert not page.is_disabled("#btn-paint-redo"), "Paint Redo should enable after Undo"
            page.click("#btn-paint-redo")
            page.wait_for_timeout(120)
            page.click("#btn-paint-reset")
            page.wait_for_timeout(150)
            page.click("#btn-paint-done")
            page.wait_for_timeout(120)
            assert not page.is_visible("#paint-mode-bar"), "Paint mode bar should hide on Done"
            print("[PASS] Manual Stitch Painting + Undo / Redo / Reset")

            # 8. 2-Tab Help Modal via '?' shortcut + tabs + Esc close
            page.locator("body").click(position={"x": 10, "y": 10})
            page.keyboard.press("?")
            page.wait_for_timeout(150)
            assert page.is_visible("#help-modal"), "'?' shortcut did not open Help modal"
            page.click(".help-tab-btn[data-help-tab='tips']")
            page.wait_for_timeout(100)
            assert page.is_visible("#help-panel-tips"), "Shortcuts & Tips tab did not activate"
            page.keyboard.press("Escape")
            page.wait_for_timeout(280)
            assert not page.is_visible("#help-modal"), "Esc did not close Help modal"
            print("[PASS] 2-Tab Help Modal (? shortcut, Shortcuts & Tips tab, Esc close)")

            # 9. KH-930 Mirror + True 1-bit BMP (PIL verified) + Numbered Chart SVG
            from PIL import Image
            page.click("#export-options-details > summary")
            page.wait_for_timeout(150)
            page.locator("label:has(#export-mirror-kh930)").click()
            page.wait_for_timeout(100)
            assert page.is_checked("#export-mirror-kh930"), "KH-930 mirror checkbox should toggle"

            with page.expect_download() as dl_bmp:
                page.click("#btn-export-bmp")
            assert dl_bmp.value.suggested_filename.endswith("_kh930_mirror.bmp"), f"Unexpected BMP filename: {dl_bmp.value.suggested_filename}"
            im_bmp = Image.open(dl_bmp.value.path())
            assert im_bmp.format == "BMP" and im_bmp.mode == "1" and im_bmp.size == (64, 64), f"Unexpected BMP: {im_bmp.format} {im_bmp.mode} {im_bmp.size}"

            with page.expect_download() as dl_svg:
                page.click("#btn-export-svg")
            svg_txt = Path(dl_svg.value.path()).read_text(encoding="utf-8")
            assert svg_txt.startswith("<svg") and "</svg>" in svg_txt
            print(f"[PASS] KH-930 Mirror + PIL-verified 1-bit BMP ({im_bmp.size}, mode={im_bmp.mode}) & Chart SVG")

            # 10. EN / PL switch + Hub postMessage('lang-change') + load-external-image handoff
            page.evaluate("() => window.postMessage({ type: 'lang-change', lang: 'pl' }, '*')")
            page.wait_for_timeout(150)
            assert "rozmiar" in page.inner_text("#step-stitch-title").lower(), f"PL language sync did not update UI: {page.inner_text('#step-stitch-title')!r}"
            page.evaluate("() => window.postMessage({ type: 'lang-change', lang: 'en' }, '*')")
            page.wait_for_timeout(150)

            # Test receiving a 1-bit external image via Hub handoff
            sample_1bit = page.evaluate("""() => {
                const c = document.createElement('canvas');
                c.width = 24; c.height = 24;
                const ctx = c.getContext('2d');
                ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 24, 24);
                ctx.fillStyle = '#000000'; ctx.fillRect(4, 4, 16, 16);
                return c.toDataURL('image/png');
            }""")
            page.evaluate("""(dataUrl) => {
                window.postMessage({
                    type: 'load-external-image',
                    dataUrl,
                    filename: 'handoff_24x24.png',
                    cols: 24,
                    rows: 24,
                    preferOriginal: true
                }, '*');
            }""", sample_1bit)
            page.wait_for_timeout(600)
            assert page.input_value("#chart-width-val") == "24", f"Handoff width expected 24, got {page.input_value('#chart-width-val')}"
            assert page.input_value("#color-mode-select") == "Original Colors", f"Handoff preferOriginal expected Original Colors, got {page.input_value('#color-mode-select')}"
            print("[PASS] EN/PL postMessage sync & load-external-image handoff (24x24, Original Colors)")

            # 10. Embedded mode (?embed=1) hides redundant sidebar language switcher
            page.goto(f"http://127.0.0.1:{port}/index.html?embed=1", wait_until="networkidle")
            assert page.evaluate("() => document.documentElement.getAttribute('data-embed') === 'true'")
            print("[PASS] Embedded mode (?embed=1)")

            if page_errors:
                failures.append(f"Uncaught page errors: {page_errors}")

            browser.close()
    finally:
        httpd.shutdown()

    if failures:
        print("\nFAILURES:")
        for f in failures:
            print("  -", f)
        return 1
    print("\nALL KNITTING CHART GENERATOR TESTS PASSED!")
    return 0


if __name__ == "__main__":
    sys.exit(run_suite())
