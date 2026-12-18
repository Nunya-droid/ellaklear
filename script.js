/* =========================================================
   PORTFOLIO SCRIPT
   Gyamfi Emmanuella Afriyie
   ---------------------------------------------------------
   Contents:
   1. Helpers
   2. Sticky header shadow & back-to-top button
   3. Highlight the menu link of the current section
   4. Mobile menu (close after a link is chosen)
   5. Scroll-reveal animations
   6. Skill bars & percentage counters
   7. Typing effect in the hero
   8. Contact form validation
   9. Footer year
   ========================================================= */


/* =========================================================
   1. HELPERS
   ========================================================= */

// True if the visitor has asked their device for less motion
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


/* =========================================================
   2. STICKY HEADER SHADOW & BACK-TO-TOP BUTTON
   ========================================================= */
const header = document.querySelector(".header");
const backToTop = document.getElementById("back-to-top");

function handleScrollEffects() {
    const scrolled = window.scrollY;

    // Add a soft shadow under the navbar once we leave the very top
    header.classList.toggle("scrolled", scrolled > 20);

    // Show the back-to-top button after scrolling down a little
    backToTop.classList.toggle("show", scrolled > 600);
}


/* =========================================================
   3. HIGHLIGHT THE MENU LINK OF THE CURRENT SECTION
   ========================================================= */
const navLinks = document.querySelectorAll(".nav-links a");

// Build a list of { link, section } pairs from the menu links
const navTargets = Array.from(navLinks)
    .map(function (link) {
        const section = document.querySelector(link.getAttribute("href"));
        return { link: link, section: section };
    })
    .filter(function (item) {
        return item.section !== null;
    });

function highlightCurrentSection() {
    const position = window.scrollY + 140; // a little below the navbar
    let current = navTargets[0];

    // The current section is the last one whose top we have scrolled past
    navTargets.forEach(function (item) {
        if (item.section.offsetTop <= position) {
            current = item;
        }
    });

    // At the very bottom of the page, always highlight the last link (Contact)
    const atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
    if (atBottom) {
        current = navTargets[navTargets.length - 1];
    }

    navTargets.forEach(function (item) {
        item.link.classList.toggle("active", item === current);
    });
}

// Run the scroll functions at most once per frame (keeps scrolling smooth)
let ticking = false;

window.addEventListener("scroll", function () {
    if (!ticking) {
        window.requestAnimationFrame(function () {
            handleScrollEffects();
            highlightCurrentSection();
            ticking = false;
        });
        ticking = true;
    }
});

// Also run once when the page first loads
handleScrollEffects();
highlightCurrentSection();


/* =========================================================
   4. MOBILE MENU
   The menu opens with a checkbox (pure CSS). Here we close
   it after a link is clicked, on Escape, or on outside click.
   ========================================================= */
const navToggle = document.getElementById("nav-toggle");
const nav = document.querySelector(".nav");

navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
        navToggle.checked = false;
    });
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        navToggle.checked = false;
    }
});

document.addEventListener("click", function (event) {
    if (navToggle.checked && !nav.contains(event.target)) {
        navToggle.checked = false;
    }
});


/* =========================================================
   5. SCROLL-REVEAL ANIMATIONS
   Elements with the class "reveal" fade up when they scroll
   into view. Cards in the same group appear one after another.
   ========================================================= */
const revealElements = document.querySelectorAll(".reveal");

// Give cards that sit side by side a small staggered delay
revealElements.forEach(function (element) {
    const siblings = Array.from(element.parentElement.children).filter(function (child) {
        return child.classList.contains("reveal");
    });
    const index = siblings.indexOf(element);
    element.style.setProperty("--delay", Math.min(index * 0.1, 0.5) + "s");
});

function showElement(element) {
    element.classList.add("is-visible");

    // If this is a skill card, count its percentage up too
    if (element.classList.contains("skill-card")) {
        countUpPercentage(element);
    }
}

if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                showElement(entry.target);
                observer.unobserve(entry.target); // animate only once
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: "0px 0px -40px 0px"
    });

    revealElements.forEach(function (element) {
        revealObserver.observe(element);
    });
} else {
    // Very old browsers: just show everything
    revealElements.forEach(showElement);
}


/* =========================================================
   6. SKILL PERCENTAGE COUNTERS
   Counts the number from 0% up to its value (e.g. 0% → 85%).
   ========================================================= */
function countUpPercentage(card) {
    const label = card.querySelector(".progress-label span:last-child");
    if (!label) {
        return;
    }

    const target = parseInt(label.textContent, 10);
    if (prefersReducedMotion || isNaN(target)) {
        return;
    }

    const duration = 1400; // milliseconds
    const delay = 300;     // wait for the card to start appearing
    let startTime = null;

    label.textContent = "0%";

    function step(timestamp) {
        if (startTime === null) {
            startTime = timestamp;
        }
        const progress = Math.min((timestamp - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // slows down near the end
        label.textContent = Math.round(eased * target) + "%";

        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    }

    setTimeout(function () {
        window.requestAnimationFrame(step);
    }, delay);
}


/* =========================================================
   7. TYPING EFFECT IN THE HERO
   Types each word from data-words, pauses, deletes it, and
   moves on to the next word, forever.
   ========================================================= */
const typedText = document.querySelector(".typed-text");

if (typedText && !prefersReducedMotion) {
    const words = typedText.dataset.words.split("|");
    let wordIndex = 0;
    let charIndex = words[0].length; // the first word is already shown
    let isDeleting = true;

    const typingSpeed = 85;     // ms per letter when typing
    const deletingSpeed = 45;   // ms per letter when deleting
    const pauseAfterWord = 1800;
    const pauseBeforeWord = 400;

    function typeLoop() {
        const currentWord = words[wordIndex];

        if (isDeleting) {
            charIndex--;
        } else {
            charIndex++;
        }

        typedText.textContent = currentWord.substring(0, charIndex);

        let nextDelay = isDeleting ? deletingSpeed : typingSpeed;

        if (!isDeleting && charIndex === currentWord.length) {
            // Finished typing: wait, then start deleting
            isDeleting = true;
            nextDelay = pauseAfterWord;
        } else if (isDeleting && charIndex === 0) {
            // Finished deleting: move to the next word
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            nextDelay = pauseBeforeWord;
        }

        setTimeout(typeLoop, nextDelay);
    }

    // Start after the hero has faded in
    setTimeout(typeLoop, 2600);
}


/* =========================================================
   8. CONTACT FORM VALIDATION
   Checks each field and shows friendly messages. When all
   is well, it opens the visitor's email app with the
   message ready to send (no server needed).
   ========================================================= */
const form = document.getElementById("contact-form");
const messageBox = document.getElementById("message");
const charCount = document.getElementById("char-count");
const formStatus = document.getElementById("form-status");

// Live character counter for the message box
function updateCharCount() {
    charCount.textContent = messageBox.value.length + " / " + messageBox.maxLength;
}

messageBox.addEventListener("input", updateCharCount);

// Show or clear an error under a field
function setError(field, message) {
    const group = field.closest(".form-group");
    group.classList.toggle("has-error", message !== "");
    group.querySelector(".error-message").textContent = message;
}

// Check one field and return true if it is valid
function validateField(field) {
    const value = field.value.trim();
    let message = "";

    if (field.id === "name") {
        if (value === "") {
            message = "Please enter your name.";
        } else if (value.length < 2) {
            message = "Your name looks a little short.";
        }
    }

    if (field.id === "email") {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (value === "") {
            message = "Please enter your email address.";
        } else if (!emailPattern.test(value)) {
            message = "Please enter a valid email, like ellaklear167@gmail.com.";
        }
    }

    if (field.id === "message") {
        if (value === "") {
            message = "Please write a message.";
        } else if (value.length < 10) {
            message = "Your message should be at least 10 characters.";
        }
    }

    setError(field, message);
    return message === "";
}

const fields = form.querySelectorAll("input, textarea");

// Clear an error as soon as the visitor fixes the field
fields.forEach(function (field) {
    field.addEventListener("input", function () {
        if (field.closest(".form-group").classList.contains("has-error")) {
            validateField(field);
        }
    });
    field.addEventListener("blur", function () {
        if (field.value.trim() !== "") {
            validateField(field);
        }
    });
});

form.addEventListener("submit", function (event) {
    event.preventDefault(); // stop the page from reloading

    // Check every field (not stopping at the first error)
    let allValid = true;
    fields.forEach(function (field) {
        if (!validateField(field)) {
            allValid = false;
        }
    });

    if (!allValid) {
        formStatus.classList.remove("show");
        form.querySelector(".has-error input, .has-error textarea").focus();
        return;
    }

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = messageBox.value.trim();

    // Build an email and open it in the visitor's email app
    const subject = "Portfolio message from " + name;
    const body = message + "\n\n— " + name + " (" + email + ")";
    const mailto = "mailto:" + form.dataset.email +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);

    window.location.href = mailto;

    // Friendly confirmation, then reset the form
    formStatus.textContent = "Thank you, " + name + "! Your email app should now open with your message ready to send.";
    formStatus.classList.add("show");
    form.reset();
    updateCharCount();
});


/* =========================================================
   9. FOOTER YEAR
   Keeps the copyright year current automatically.
   ========================================================= */
document.getElementById("year").textContent = new Date().getFullYear();
