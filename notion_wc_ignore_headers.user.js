// ==UserScript==
// @name         Notion Word Counter (Efficient, Ignore Headings)
// @namespace    http://tampermonkey.net/
// @version      1.5
// @description  Live word counter for Notion, ignoring headings and optimized to avoid lag
// @author       You
// @match        https://www.notion.so/*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    function initCounter() {
        if (document.getElementById("notion-word-counter")) return; // avoid duplicates

        // Create floating counter
        const counter = document.createElement("div");
        counter.id = "notion-word-counter";
        counter.style.position = "fixed";
        counter.style.bottom = "40px";
        counter.style.right = "100px";
        counter.style.padding = "6px 10px";
        counter.style.background = "rgba(32,32,32,0.85)";
        counter.style.color = "#fff";
        counter.style.fontFamily = "sans-serif";
        counter.style.fontSize = "16px";
        counter.style.borderRadius = "6px";
        counter.style.zIndex = "999999"; // higher than notion overlays
        counter.innerText = "Words: 0";
        document.body.appendChild(counter);

        // Debounce helper
        let debounceTimer;
        function debounce(fn, delay) {
            return function () {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(fn, delay);
            };
        }

        function countWords() {
            let totalWords = 0;

            // Get all notion blocks
            const blocks = document.querySelectorAll("[data-block-id]");

            blocks.forEach(block => {
                // Ignore headings
                if (block.getAttribute("role") === "heading") return;

                const text = block.innerText.trim();
                if (!text) return;

                const words = text.match(/\b[\w’']+\b/g);
                if (words) totalWords += words.length;
            });

            counter.innerText = `Words: ${totalWords}`;
        }

        const debouncedCountWords = debounce(countWords, 300);

        // Observe DOM changes
        const observer = new MutationObserver(debouncedCountWords);
        observer.observe(document.body, { childList: true, subtree: true });

        // Initial run
        countWords();
    }

    // Wait until Notion page fully loads
    const interval = setInterval(() => {
        if (document.body) {
            clearInterval(interval);
            initCounter();
        }
    }, 1000);
})();
