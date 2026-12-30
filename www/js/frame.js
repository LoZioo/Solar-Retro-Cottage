/*
 * A reload leaves full screen, and a page cannot ask for it again without a tap. So
 * where the browser has full screen, the dashboard runs in the frame of frame.html,
 * which stays in full screen while the dashboard reloads. ES5 only.
 */

(function () {
	"use strict";

	var page = document.documentElement;

	if (window === window.top && /^https?:$/.test(window.location.protocol) &&
		(page.requestFullscreen || page.webkitRequestFullscreen) &&
		(document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
		window.location.replace("frame.html");
	}
}());
