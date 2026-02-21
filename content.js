// content.js
console.log("Wellness Content Script Loaded and Listening.");

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log("Content Script received:", request.action);

    if (request.action === "SHOW_BREAK") {
        showOverlay();
        sendResponse({ status: "Acknowledged" }); // Send a response back to prevent the error
    } else if (request.action === "HIDE_BREAK") {
        removeOverlay();
        sendResponse({ status: "Hidden" });
    }
    return true; // Keep the message channel open for async responses
});

function showOverlay() {
    if (document.getElementById("wellness-overlay")) return;

    const overlayFrame = document.createElement("iframe");
    overlayFrame.id = "wellness-overlay";
    overlayFrame.src = chrome.runtime.getURL("overlay.html");

    Object.assign(overlayFrame.style, {
        position: "fixed",
        top: "0",
        left: "0",
        width: "100vw",
        height: "100vh",
        border: "none",
        zIndex: "2147483647",
        background: "transparent"
    });

    document.documentElement.appendChild(overlayFrame);
}

function removeOverlay() {
    const frame = document.getElementById("wellness-overlay");
    if (frame) frame.remove();
}