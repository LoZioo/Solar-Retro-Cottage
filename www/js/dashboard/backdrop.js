/*
 * A screen of another shape than the dashboard leaves strips around it: they are
 * painted by stretching the edges of the background, so the sky, the hills and the
 * lawn go on to the edges of the screen. ES5 only.
 */

(function () {
	"use strict";

	var dashboard = window.Dashboard;

	if (!dashboard) {
		return;
	}

	var WIDTH = 800;
	var HEIGHT = 480;
	// The driveway reaches the bottom of the background between these two points, and
	// widens by these pixels for each pixel down.
	var DRIVE_LEFT = 500;
	var DRIVE_RIGHT = 640;
	var LEFT_SLOPE = 0.124;
	var RIGHT_SLOPE = 0.69;
	// The background draws steps across it, further apart towards the bottom. The next
	// one comes at its lower edge, and each gap after it grows by these pixels.
	var NEXT_STEP = 480.5;
	var NEXT_GAP = 38;
	var GAP_GROWTH = 4;

	var canvas = null;
	var painted = "";

	// Called on every change of size and once a second, so it paints only when needed.
	function paintBackdrop(scale) {
		var image = dashboard.byId("background");
		var page = document.querySelector(".dashboard");
		var width = window.innerWidth;
		var height = window.innerHeight;
		var box = page.getBoundingClientRect();
		var fog = /\bfog\b/.test(dashboard.byId("sky").className);
		// With the readings at the edges the settings veil the sides themselves.
		var dimmed = !dashboard.side && /\bopen\b/.test(dashboard.byId("settings").className);
		var key;
		var picture;
		var drive;
		var context;
		var left;
		var top;
		var right;
		var bottom;
		var step;
		var gap;
		var y;

		// The dashboard and its background cover the whole screen, as on the target.
		if (width <= WIDTH * scale + 0.5 && height <= HEIGHT * scale + 0.5) {
			if (canvas) {
				canvas.style.display = "none";
				painted = "";
			}
			return;
		}

		if (!image.complete || !image.naturalWidth) {
			return;
		}

		key = [image.src, width, height, scale, fog, dimmed].join(" ");
		if (key === painted) {
			return;
		}
		painted = key;

		if (!canvas) {
			canvas = document.createElement("canvas");
			canvas.className = "backdrop";
			document.body.appendChild(canvas);
		}
		canvas.style.display = "block";
		canvas.width = width;
		canvas.height = height;

		// A canvas of the picture: its parts can be stretched on every browser.
		picture = document.createElement("canvas");
		picture.width = WIDTH;
		picture.height = HEIGHT;
		picture.getContext("2d").drawImage(image, 0, 0, WIDTH, HEIGHT);

		// Where the background is on the screen.
		left = box.left;
		top = (box.height / scale / 2 - HEIGHT / 2) * scale;
		right = left + WIDTH * scale;
		bottom = top + HEIGHT * scale;
		context = canvas.getContext("2d");

		// Sky above, lawn below, then the two sides. One pixel of overlap hides the seams.
		if (top > 0) {
			context.drawImage(picture, 0, 0, 1, 1, 0, 0, width, top + 1);
		}
		if (bottom < height) {
			context.drawImage(picture, 0, HEIGHT - 1, 1, 1, 0, bottom - 1, width, height - bottom + 1);
			drive = picture.getContext("2d").getImageData((DRIVE_LEFT + DRIVE_RIGHT) / 2, HEIGHT - 2, 1, 1).data;
			context.fillStyle = "rgb(" + drive[0] + ", " + drive[1] + ", " + drive[2] + ")";
			context.beginPath();
			context.moveTo(left + DRIVE_LEFT * scale, bottom - 1);
			context.lineTo(left + DRIVE_RIGHT * scale, bottom - 1);
			context.lineTo(left + DRIVE_RIGHT * scale + (height - bottom) * RIGHT_SLOPE, height);
			context.lineTo(left + DRIVE_LEFT * scale + (height - bottom) * LEFT_SLOPE, height);
			context.fill();

			// The steps go on, with the same colour and perspective.
			context.strokeStyle = /theme-(night|dusk)/.test(document.body.className) ?
				"rgba(255, 255, 255, 0.16)" : "rgba(0, 0, 0, 0.1)";
			context.lineWidth = 1.5 * scale;
			context.beginPath();
			gap = NEXT_GAP;
			for (step = NEXT_STEP; top + step * scale < height; step += gap, gap += GAP_GROWTH) {
				y = top + step * scale;
				context.moveTo(left + (DRIVE_LEFT + (step - HEIGHT) * LEFT_SLOPE + 3) * scale, y + 0.5);
				context.lineTo(left + (DRIVE_RIGHT + (step - HEIGHT) * RIGHT_SLOPE - 3) * scale, y + 0.5);
			}
			context.stroke();
		}
		if (left > 0) {
			context.drawImage(picture, 0, 0, 1, HEIGHT, 0, top, left + 1, HEIGHT * scale);
			context.drawImage(picture, WIDTH - 1, 0, 1, HEIGHT, right - 1, top, width - right + 1, HEIGHT * scale);
		}

		// The same veils the dashboard has over itself, only beside it: above and below
		// the background its own ones already cover the canvas.
		if (fog) {
			veil("rgba(225, 232, 240, 0.4)");
		}
		if (dimmed) {
			veil("rgba(20, 32, 56, 0.45)");
		}

		function veil(colour) {
			if (left > 0) {
				context.fillStyle = colour;
				context.fillRect(0, 0, left, height);
				context.fillRect(right, 0, width - right, height);
			}
		}
	}

	dashboard.paintBackdrop = paintBackdrop;
}());
