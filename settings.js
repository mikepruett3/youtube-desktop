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

// Defaults to true (minimize to tray on close) -- the behavior added for
// issue #6. Explicit default (rather than leaving it undefined like getHA)
// since off here means "quit on close", the pre-#6 behavior, not a neutral
// unset state.
function getMinimizeToTray () {
    return store.get("minimizeToTray", true)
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