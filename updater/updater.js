/* Lander Workflow - online update checker
 * ES5-compatible for Adobe CEP panels.
 * This module checks metadata only; installation is handled by a separate
 * signed/verified helper after the update package and installer are published.
 */
(function (window) {
  "use strict";

  var MANIFEST_URL = "https://raw.githubusercontent.com/lander-workflow20/lander-workflow-updates/main/latest.json";
  var RELEASE_URL = "https://github.com/lander-workflow20/lander-workflow-updates/releases/latest";
  var CHECK_TIMEOUT = 12000;

  function parseVersion(value) {
    var parts = String(value || "0").replace(/^v/i, "").split(".");
    var out = [];
    for (var i = 0; i < 3; i++) {
      var n = parseInt(parts[i] || "0", 10);
      out.push(isNaN(n) ? 0 : n);
    }
    return out;
  }

  function isNewer(remote, local) {
    var a = parseVersion(remote);
    var b = parseVersion(local);
    for (var i = 0; i < 3; i++) {
      if (a[i] > b[i]) return true;
      if (a[i] < b[i]) return false;
    }
    return false;
  }

  function emit(name, detail) {
    var event;
    try {
      event = new CustomEvent(name, { detail: detail });
      window.dispatchEvent(event);
    } catch (e) {}
  }

  function check(localVersion, callback) {
    var xhr = new XMLHttpRequest();
    var done = false;
    var timer = window.setTimeout(function () {
      if (done) return;
      done = true;
      try { xhr.abort(); } catch (e) {}
      var timeoutResult = { ok: false, reason: "timeout" };
      emit("lw:update-check-error", timeoutResult);
      if (callback) callback(timeoutResult);
    }, CHECK_TIMEOUT);

    function finish(result) {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      if (callback) callback(result);
    }

    xhr.open("GET", MANIFEST_URL + "?t=" + new Date().getTime(), true);
    xhr.setRequestHeader("Cache-Control", "no-cache");
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4 || done) return;
      if (xhr.status < 200 || xhr.status >= 300) {
        var errorResult = { ok: false, reason: "http", status: xhr.status };
        emit("lw:update-check-error", errorResult);
        return finish(errorResult);
      }
      var data;
      try {
        data = JSON.parse(xhr.responseText);
      } catch (e) {
        var parseResult = { ok: false, reason: "invalid-manifest" };
        emit("lw:update-check-error", parseResult);
        return finish(parseResult);
      }

      if (!data || data.product !== "Lander Workflow" ||
          data.extensionId !== "com.lander.workflow.main" ||
          !data.latestVersion) {
        var invalidResult = { ok: false, reason: "manifest-mismatch" };
        emit("lw:update-check-error", invalidResult);
        return finish(invalidResult);
      }

      var result = {
        ok: true,
        currentVersion: String(localVersion || "1.6.0"),
        latestVersion: String(data.latestVersion),
        updateAvailable: isNewer(data.latestVersion, localVersion || "1.6.0"),
        packageUrl: data.packageUrl || "",
        releaseUrl: data.releaseUrl || RELEASE_URL,
        releaseNotes: data.releaseNotes || [],
        mandatory: data.mandatory === true,
        manifest: data
      };

      if (result.updateAvailable) emit("lw:update-available", result);
      else emit("lw:up-to-date", result);
      finish(result);
    };
    xhr.onerror = function () {
      var networkResult = { ok: false, reason: "network" };
      emit("lw:update-check-error", networkResult);
      finish(networkResult);
    };
    try { xhr.send(null); }
    catch (e) {
      var sendResult = { ok: false, reason: "send-failed" };
      emit("lw:update-check-error", sendResult);
      finish(sendResult);
    }
  }

  window.LWUpdater = {
    check: check,
    isNewer: isNewer,
    manifestUrl: MANIFEST_URL,
    releaseUrl: RELEASE_URL
  };
}(window));
