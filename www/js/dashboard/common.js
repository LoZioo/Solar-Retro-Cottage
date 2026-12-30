/*
 * What the other scripts of the dashboard share, in window.Dashboard. Without a
 * configuration it is not defined and they do nothing.
 *
 * Solar Retro Cottage runs on ES5 and later.
 * Do not use newer syntax or APIs: let, const, arrow functions, template literals,
 * classes, Promise, fetch or WebSocket. One unsupported syntax stops the whole script.
 */

(function () {
	"use strict";

	// Set by config.js. Without it the dashboard does not start.
	var config = window.DASHBOARD_CONFIG;

	if (!config || !config.entities) {
		window.alert("Configuration not found or not valid. Copy js/config.example.js to js/config.js, " +
			"fill it in, then press OK to reload the page.");
		window.location.reload(true);
		return;
	}

	var entities = config.entities;

	var MISSING = "\u2014";

	function byId(id) {
		return document.getElementById(id);
	}

	// Writing the same value again still makes the tablet draw again.
	function setText(id, text) {
		var element = byId(id);

		if (element.textContent !== String(text)) {
			element.textContent = text;
		}
	}

	function setAttribute(element, name, value) {
		if (element.getAttribute(name) !== String(value)) {
			element.setAttribute(name, value);
		}
	}

	function hasValue(value) {
		return typeof value === "number" && isFinite(value);
	}

	function twoDigits(number) {
		return (number < 10 ? "0" : "") + number;
	}

	// Load the page again, but only while the server answers: the browser would stop at
	// an error page. For callers that try again later.
	function reloadWhenReachable() {
		var request = new XMLHttpRequest();

		request.onreadystatechange = function () {
			if (request.readyState === 4 && request.status === 200) {
				window.location.reload(true);
			}
		};
		// The query keeps the browser from answering with its own copy.
		request.open("HEAD", window.location.href.split(/[?#]/)[0] + "?check=" + new Date().getTime(), true);
		request.send();
	}

	window.Dashboard = {
		reloadWhenReachable: reloadWhenReachable,
		config: config,
		entities: entities,
		byId: byId,
		setText: setText,
		setAttribute: setAttribute,
		hasValue: hasValue,
		twoDigits: twoDigits,
		MISSING: MISSING
	};
}());
