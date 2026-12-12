// settings.js

const Store = require('electron-store');
const store = new Store();

function getHA () {
    const ha = store.get("ha")
    return ha
}

function setHA (status) {
    store.set("ha", status)
    return status
}

// Defaults to false (quit on close) -- the pre-#6 behavior. Explicit
// default (rather than leaving it undefined like getHA) since users opt
// into minimize-to-tray from the tray menu rather than it being the
// out-of-the-box behavior.
function getMinimizeToTray () {
    return store.get("minimizeToTray", false)
}

function setMinimizeToTray (status) {
    store.set("minimizeToTray", status)
    return status
}

module.exports = {
    getHA: getHA,
    setHA: setHA,
    getMinimizeToTray: getMinimizeToTray,
    setMinimizeToTray: setMinimizeToTray
}