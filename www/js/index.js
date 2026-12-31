/*
 * The readings, the clock and the buttons, and the start of the page.
 */

(function () {
	"use strict";

	var dashboard = window.Dashboard;

	if (!dashboard) {
		return;
	}

	var byId = dashboard.byId;
	var setText = dashboard.setText;
	var setAttribute = dashboard.setAttribute;
	var hasValue = dashboard.hasValue;
	var twoDigits = dashboard.twoDigits;
	var MISSING = dashboard.MISSING;
	var setFlow = dashboard.setFlow;
	var layoutLinks = dashboard.layoutLinks;
	var MIN_FLOW_W = dashboard.MIN_FLOW_W;

	// Charge percentages at which the battery turns yellow and red.
	var BATTERY_LOW = 20;
	var BATTERY_EMPTY = 10;
	// The grid is idle only when it shows 0 W.
	var GRID_MIN_W = 0.5;

	var readings = {};
	var shownMinute = -1;

	function formatPower(watts) {
		return hasValue(watts) ? Math.abs(Math.round(watts)) + " W" : MISSING;
	}

	function describeFlow(watts, positive, negative, minimum) {
		if (!hasValue(watts)) {
			return "noData";
		}

		if (Math.abs(watts) < (minimum || MIN_FLOW_W)) {
			return "idle";
		}

		return watts > 0 ? positive : negative;
	}

	function showState(id, key) {
		var element = byId(id);
		// Badges keep their arrow: the text goes in a child element.
		var label = byId(id + "-text") ? id + "-text" : id;

		setText(label, dashboard.text(key));
		element.className = "state " + key;
	}

	// Class of the battery title, which gives the gauge its colour.
	function batteryClass(percent) {
		var shown = hasValue(percent) ? Math.round(percent) : null;

		if (shown === null || shown > BATTERY_LOW) {
			return "label";
		}

		return shown > BATTERY_EMPTY ? "label battery-low" : "label battery-empty";
	}

	// The arrows beside the pole follow the direction of the grid power.
	function showGridArrows(watts) {
		var way = !hasValue(watts) || Math.abs(watts) < GRID_MIN_W ? "" : watts > 0 ? " import" : " export";

		var arrows = byId("grid-arrows");

		if (arrows.className === "scene grid-arrows" + way) {
			return;
		}

		// New arrows start their animations together. Kept ones would stay out of step
		// after the direction changes, because the middle one keeps the same animation.
		arrows.className = "scene grid-arrows" + way;
		arrows.innerHTML = "<span></span><span></span><span></span>";
	}

	function render() {
		var percent = readings.batteryPercent;

		setText("solar-value", formatPower(readings.solarW));
		setText("load-value", formatPower(readings.loadW));
		setText("grid-value", formatPower(readings.gridW));
		setText("battery-value", formatPower(readings.batteryW));

		showState("grid-state", describeFlow(readings.gridW, "importing", "exporting", GRID_MIN_W));
		showState("battery-state", describeFlow(readings.batteryW, "discharging", "charging"));

		setText("battery-level", hasValue(percent) ? Math.round(percent) : MISSING);
		setAttribute(byId("battery-label"), "class", batteryClass(percent));
		byId("battery-fill").style.width = (hasValue(percent) ? Math.max(0, Math.min(100, percent)) : 0) + "%";
		// A nearly full fill reaches the rounded right side too.
		byId("battery-fill").style.borderRadius = percent >= 95 ? "5px" : "5px 0 0 5px";

		setFlow("solar-flow", readings.solarW);
		setFlow("load-flow", readings.loadW, readings.solarW < readings.loadW);
		// The grid path goes from the inverter to the pole, which is exporting.
		setFlow("grid-flow", -readings.gridW, readings.gridW > 0, GRID_MIN_W);
		setFlow("battery-flow", readings.batteryW, readings.batteryW > 0);
		showGridArrows(readings.gridW);
		layoutLinks();
	}

	function showClock() {
		var now = new Date();
		var time = twoDigits(now.getHours()) + ":" + twoDigits(now.getMinutes());
		var date = dashboard.text("days")[now.getDay()] + " " + now.getDate() + " " + dashboard.text("months")[now.getMonth()];

		setText("clock-time", time);
		setText("clock-date", date);
	}

	// Clock, theme and weather icon can only change when the minute does.
	function tick() {
		var minute = new Date().getMinutes();

		if (minute !== shownMinute) {
			shownMinute = minute;
			showClock();
			dashboard.applyTheme();
			dashboard.showWeather();
		}
	}

	function translate() {
		var language = dashboard.language();
		var elements = document.querySelectorAll("[data-text]");
		var i;

		for (i = 0; i < elements.length; i++) {
			elements[i].textContent = dashboard.text(elements[i].getAttribute("data-text"));
		}

		// The flag shows the current language; the label names the one it switches to.
		byId("language-flag").src = language === "it" ? "images/flags/it.svg" : "images/flags/gb.svg";
		byId("language-button").setAttribute("aria-label", language === "it" ? "English" : "Italiano");

		byId("navbar-button").setAttribute("aria-label", dashboard.text(dashboard.canFullscreen ? "fullscreen" : "systemBar"));
		byId("refresh-button").setAttribute("aria-label", dashboard.text("refresh"));
		byId("settings-button").setAttribute("aria-label", dashboard.text("settings"));
		byId("settings-close").setAttribute("aria-label", dashboard.text("close"));
		document.documentElement.lang = language;
		showClock();
		render();
		dashboard.showStatus();
	}

	dashboard.translate = translate;

	// On a wider screen the readings and the buttons go to its edges, while the scene
	// stays in the middle. The extra room on each side is in dashboard pixels.
	function reachEdges(page, side) {
		var places = [
			[".reading-solar", "left", 16],
			[".reading-battery", "left", 16],
			[".status", "left", 16],
			[".reading-grid", "right", 16],
			[".actions", "right", 0]
		];
		var settings = byId("settings").style;
		var i;

		if (side === (dashboard.side || 0)) {
			return;
		}
		dashboard.side = side;

		for (i = 0; i < places.length; i++) {
			page.querySelector(places[i][0]).style[places[i][1]] = side ? places[i][2] - side + "px" : "";
		}

		// The veil of the settings covers the sides too, around the same window.
		settings.left = side ? -side + "px" : "";
		settings.borderLeft = settings.borderRight = side ? side + "px solid rgba(20, 32, 56, 0.45)" : "";
		document.documentElement.style.overflow = document.body.style.overflow = side ? "hidden" : "";
		dashboard.layoutLinks();
	}

	// The layout is made for the minimum target, 800 x 480, and stays complete down to
	// 800 x 432. Other screens show it scaled, and backdrop.js paints what it leaves
	// uncovered. All the 480 rows are kept, where the scene stays clear of the clock;
	// only a screen too small for them at full size gives some up to stay readable. On
	// the target itself nothing changes.
	function fitScreen() {
		var page = document.querySelector(".dashboard");
		var scale = Math.min(window.innerWidth / 800, window.innerHeight / 480);
		var tight;
		var side;

		if (scale < 1) {
			scale = Math.max(scale, Math.min(1, window.innerWidth / 800, window.innerHeight / 432));
		}

		if (scale === 1) {
			if (dashboard.scale && dashboard.scale !== 1) {
				page.removeAttribute("style");
			}
		} else {
			page.style.position = "absolute";
			page.style.top = "0";
			page.style.left = (window.innerWidth - 800 * scale) / 2 + "px";
			page.style.margin = "0";
			page.style.height = window.innerHeight / scale + "px";
			page.style.webkitTransformOrigin = page.style.transformOrigin = "0 0";
			page.style.webkitTransform = page.style.transform = "scale(" + scale + ")";
		}

		// With fewer rows the clock gets smaller, to leave the mascot clear. The target,
		// 800 wide at full size, keeps its own clock.
		tight = window.innerHeight / scale < 479 && !(scale === 1 && window.innerWidth === 800);
		side = Math.floor((window.innerWidth / scale - 800) / 2);
		side = side > 4 ? side : 0;
		page.className = "dashboard" + (tight ? " tight" : "") + (side ? " wide" : "");
		reachEdges(page, side);

		dashboard.scale = scale;
		dashboard.paintBackdrop(scale);
	}

	byId("language-button").addEventListener("click", function () {
		dashboard.switchLanguage();
		translate();
	}, false);

	// Full screen hides the system bar where the browser allows a page to ask for it.
	// The screen is that of the page around the frame, see frame.js. Another site that
	// embeds the dashboard does not give its page away.
	var screenDocument = document;

	try {
		screenDocument = window.top.document || document;
	} catch (error) {
		// Keep to this page.
	}

	var page = screenDocument.documentElement;
	var enter = page.requestFullscreen || page.webkitRequestFullscreen;
	var leave = screenDocument.exitFullscreen || screenDocument.webkitExitFullscreen;

	// Also chooses the icon and the name of the button.
	dashboard.canFullscreen = !!(enter && leave && (screenDocument.fullscreenEnabled || screenDocument.webkitFullscreenEnabled));

	// Opened from the home screen the app is already full screen, and the button could
	// not leave it.
	if (dashboard.canFullscreen && window.matchMedia &&
		window.matchMedia("(display-mode: fullscreen)").matches &&
		!(screenDocument.fullscreenElement || screenDocument.webkitFullscreenElement)) {
		byId("navbar-button").style.display = "none";
		// The other buttons move down into its place.
		document.querySelector(".actions").className += " two-buttons";
	}

	// Return false where the browser cannot do it.
	function toggleFullscreen() {
		if (!dashboard.canFullscreen) {
			return false;
		}

		if (screenDocument.fullscreenElement || screenDocument.webkitFullscreenElement) {
			leave.call(screenDocument);
		} else {
			enter.call(page);
		}

		return true;
	}

	// Older browsers cannot do it, such as the stock one of Android 4.2: there
	// tools/navbar-hider/navbar-hider.sh reads this message on the tablet and hides or
	// shows the bar.
	byId("navbar-button").addEventListener("click", function () {
		if (!toggleFullscreen()) {
			console.log("NAVBAR_HIDE");
		}
	}, false);

	byId("refresh-button").addEventListener("click", function () {
		window.location.reload(true);
	}, false);

	tick();
	translate();
	// The page size changes when the system bar is shown or hidden.
	window.addEventListener("resize", function () {
		fitScreen();
		dashboard.layoutLinks();
	}, false);

	fitScreen();
	dashboard.layoutLinks();
	// A new background or an opened window changes what is around the dashboard.
	byId("background").addEventListener("load", fitScreen, false);
	document.addEventListener("click", function () {
		window.setTimeout(fitScreen, 0);
	}, false);
	window.setInterval(function () {
		tick();
		// The background changes with the time of day and the weather.
		fitScreen();
	}, 1000);
	// The images of the theme, requested above, are loaded by now.
	window.addEventListener("load", function () {
		document.documentElement.className = "";
		fitScreen();

		// Ask for the token after the page is on screen.
		window.setTimeout(function () {
			dashboard.connect(function (latest) {
				readings = latest;
				render();
				dashboard.setWeather(readings.weather);
			});
		}, 500);
	}, false);
}());
