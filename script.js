/* =========================
   OPEN INVITATION → SLIDE LEFT → REVEAL MAIN PAGE
========================= */

document.addEventListener("DOMContentLoaded", function () {

    const introScreen = document.getElementById("introScreen");
    const introContent = document.getElementById("introContent");
    const introBackdrop = document.querySelector(".intro-backdrop");
    const openBtn = document.getElementById("openInviteBtn");
    const mainPage = document.getElementById("mainPage");
    const bgMusic = document.getElementById("bgMusic");
    const musicBtn = document.getElementById("musicBtn");

    let opened = false;

    /* =========================
       RISING GOLDEN SPARKLES (first page only)
    ========================= */

    const sparklesContainer = document.getElementById("sparkles");
    const prefersReducedMotionSparkle = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let sparkleInterval = null;

    function spawnSparkle() {

        const sparkle = document.createElement("span");
        sparkle.className = "sparkle";

        const startLeft = Math.random() * 100;
        const duration = 3.5 + Math.random() * 3.5;
        const drift = (Math.random() * 50 - 25) + "px";
        const size = 3 + Math.random() * 5;

        sparkle.style.left = startLeft + "%";
        sparkle.style.width = size + "px";
        sparkle.style.height = size + "px";
        sparkle.style.setProperty("--drift", drift);
        sparkle.style.animationDuration = duration + "s";

        sparklesContainer.appendChild(sparkle);

        setTimeout(function () {
            sparkle.remove();
        }, duration * 1000 + 200);

    }

    if (sparklesContainer && !prefersReducedMotionSparkle) {
        sparkleInterval = setInterval(spawnSparkle, 320);
        spawnSparkle();
    }

    function openInvitation() {

        if (opened) return;
        opened = true;

        if (sparkleInterval) {
            clearInterval(sparkleInterval);
        }

        openBtn.classList.add("hidden");
        introContent.classList.add("slide-out");

        // Try to start background music right on the user's tap
        // (autoplay only works after a real gesture, so this is the moment)
        if (bgMusic && musicBtn) {

            bgMusic.play().then(function () {
                musicBtn.classList.add("playing");
            }).catch(function () {
                // File missing or blocked — user can still tap the music button later
            });

        }

        // Let the card slide out to the left, then fade the site details in
        setTimeout(function () {

            introScreen.classList.add("hide");
            if (introBackdrop) introBackdrop.classList.add("hide");
            document.body.classList.remove("no-scroll");

            mainPage.classList.add("fade-in");

            setTimeout(function () {
                introScreen.style.display = "none";
                if (introBackdrop) introBackdrop.style.display = "none";
            }, 550);

        }, 900);

    }

    if (openBtn) {
        openBtn.addEventListener("click", openInvitation);
    }

    /* =========================
       FADE-INTO-BACKGROUND ON SCROLL
       Applies to every element with the "fade-scroll" class — hero
       text, couple photos, invite card, event details, venue card,
       gallery grid. As each block scrolls up past the top of the
       viewport it fades, sinks, and blurs slightly instead of just
       sliding off sharply — gives the feel of it disappearing behind
       the fixed background artwork.
    ========================= */

    const fadeElements = Array.from(document.querySelectorAll(".fade-scroll"));

    if (fadeElements.length) {

        let fadeTicking = false;

        function updateFadeScroll() {

            fadeElements.forEach(function (el) {

                const rect = el.getBoundingClientRect();
                const elHeight = rect.height || el.offsetHeight || window.innerHeight;

                // How far this element's top has scrolled past the viewport top
                const scrolledPast = -rect.top;

                // Start fading shortly after it begins crossing the top,
                // finish well before it's fully gone — tweak the two
                // multipliers below to adjust when fade starts/ends.
                const fadeStart = elHeight * 0.05;
                const fadeRange = elHeight * 0.65;

                let progress = (scrolledPast - fadeStart) / fadeRange;
                progress = Math.min(Math.max(progress, 0), 1);

                el.style.opacity = String(1 - progress);
                el.style.transform =
                    "translateY(" + (progress * -50) + "px) scale(" + (1 - progress * 0.12) + ")";
                el.style.filter = "blur(" + (progress * 3) + "px)";

            });

            fadeTicking = false;

        }

        function onFadeScroll() {
            if (!fadeTicking) {
                requestAnimationFrame(updateFadeScroll);
                fadeTicking = true;
            }
        }

        window.addEventListener("scroll", onFadeScroll, { passive: true });
        window.addEventListener("resize", updateFadeScroll);
        updateFadeScroll();

    }

    /* =========================
       SCROLLING BACKGROUND LAYERS
       Each background layer is matched to its own content section
       (video -> hero, page2 -> couple, page3 -> invitation,
       page4 -> event-details, page5 -> venue, page6 -> gallery) and
       sized/positioned to exactly cover that section's real height —
       instead of blindly splitting the whole page into equal parts.
       This guarantees a background never bleeds into the next
       section, no matter how tall or short each section is.
    ========================= */

    const scrollBg = document.getElementById("scrollBg");

    if (scrollBg && mainPage) {

        const sectionMap = [
            { layer: ".bg-layer-video", section: ".hero" },
            { layer: ".bg-layer-page2", section: ".couple" },
            { layer: ".bg-layer-page3", section: ".invitation" },
            { layer: ".bg-layer-page4", section: ".event-details" },
            { layer: ".bg-layer-page5", section: ".venue" },
            { layer: ".bg-layer-page6", section: ".gallery" }
        ];

        const videoLayer = scrollBg.querySelector(".bg-layer-video");
        const templateVideo = videoLayer ? videoLayer.querySelector("video") : null;

        // Natural aspect ratio of the background video (height / width)
        const videoAspect = 1920 / 1080;

        function tileVideoLayer() {

            if (!videoLayer || !templateVideo) return;

            const layerWidth = videoLayer.clientWidth || mainPage.clientWidth;
            const layerHeight = videoLayer.offsetHeight;
            const renderedVideoHeight = layerWidth * videoAspect;

            if (!renderedVideoHeight || !layerHeight) return;

            const tilesNeeded = Math.max(1, Math.ceil(layerHeight / renderedVideoHeight));

            // Remove any previously added clones, keep only the original video
            Array.from(videoLayer.querySelectorAll("video")).slice(1).forEach(function (v) {
                v.remove();
            });

            templateVideo.style.top = "0px";

            for (let i = 1; i < tilesNeeded; i++) {
                const clone = templateVideo.cloneNode(true);
                clone.style.top = (i * renderedVideoHeight) + "px";
                videoLayer.appendChild(clone);
                clone.play().catch(function () {});
            }

        }

        function layoutScrollBg() {

            const totalHeight = mainPage.scrollHeight;
            if (!totalHeight) return;

            scrollBg.style.height = totalHeight + "px";

            sectionMap.forEach(function (map) {

                const layer = scrollBg.querySelector(map.layer);
                const section = mainPage.querySelector(map.section);

                if (!layer || !section) return;

                layer.style.top = section.offsetTop + "px";
                layer.style.height = section.offsetHeight + "px";

            });

            tileVideoLayer();

        }

        layoutScrollBg();

        window.addEventListener("load", layoutScrollBg);
        window.addEventListener("resize", layoutScrollBg);

        // Recalculate if content height changes (images/fonts loading,
        // reveal animations, etc.)
        if (window.ResizeObserver) {
            const bgResizeObserver = new ResizeObserver(function () {
                layoutScrollBg();
            });
            bgResizeObserver.observe(mainPage);
        } else {
            // Fallback for older browsers: a few delayed re-checks
            setTimeout(layoutScrollBg, 800);
            setTimeout(layoutScrollBg, 2000);
        }

    }

});

document.addEventListener("DOMContentLoaded", function () {

    const revealEls = document.querySelectorAll(".reveal");

    const revealObserver = new IntersectionObserver(function (entries) {

        entries.forEach(function (entry) {

            if (entry.isIntersecting) {
                entry.target.classList.add("active");
                revealObserver.unobserve(entry.target);
            }

        });

    }, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });

    revealEls.forEach(function (el) {
        revealObserver.observe(el);
    });

    /* =========================
       FLOATING MUSIC BUTTON
    ========================= */

    const musicBtn = document.getElementById("musicBtn");
    const bgMusic = document.getElementById("bgMusic");

    if (musicBtn && bgMusic) {

        musicBtn.addEventListener("click", function () {

            if (bgMusic.paused) {

                bgMusic.play().catch(function () {
                    // Autoplay/file might be blocked or missing — fail silently
                });

                musicBtn.classList.add("playing");

            } else {

                bgMusic.pause();
                musicBtn.classList.remove("playing");

            }

        });

    }

    /* =========================
       GALLERY LIGHTBOX
    ========================= */

    const galleryImgs = Array.from(document.querySelectorAll(".gallery-item img"));
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightboxImg");
    const lightboxClose = document.getElementById("lightboxClose");
    const lightboxPrev = document.getElementById("lightboxPrev");
    const lightboxNext = document.getElementById("lightboxNext");

    let currentIndex = 0;

    function openLightbox(index) {
        currentIndex = index;
        lightboxImg.src = galleryImgs[currentIndex].src;
        lightboxImg.alt = galleryImgs[currentIndex].alt;
        lightbox.classList.add("active");
        document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
        lightbox.classList.remove("active");
        document.body.style.overflow = "";
    }

    function showNext(step) {
        currentIndex = (currentIndex + step + galleryImgs.length) % galleryImgs.length;
        lightboxImg.src = galleryImgs[currentIndex].src;
        lightboxImg.alt = galleryImgs[currentIndex].alt;
    }

    galleryImgs.forEach(function (img, index) {
        img.addEventListener("click", function () {
            openLightbox(index);
        });
    });

    if (lightboxClose) {
        lightboxClose.addEventListener("click", closeLightbox);
    }

    if (lightboxPrev) {
        lightboxPrev.addEventListener("click", function () {
            showNext(-1);
        });
    }

    if (lightboxNext) {
        lightboxNext.addEventListener("click", function () {
            showNext(1);
        });
    }

    if (lightbox) {

        lightbox.addEventListener("click", function (e) {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });

        document.addEventListener("keydown", function (e) {

            if (!lightbox.classList.contains("active")) return;

            if (e.key === "Escape") closeLightbox();
            if (e.key === "ArrowRight") showNext(1);
            if (e.key === "ArrowLeft") showNext(-1);

        });

    }

    /* =========================
       AMBIENT FALLING PETALS
    ========================= */

    const petalsContainer = document.getElementById("petals");
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (petalsContainer && !prefersReducedMotion) {

        const petalChars = ["🌸", "🌺", "❀"];

        function spawnPetal() {

            const petal = document.createElement("span");
            petal.className = "petal";
            petal.textContent = petalChars[Math.floor(Math.random() * petalChars.length)];

            const startLeft = Math.random() * 100;
            const duration = 8 + Math.random() * 7;
            const drift = (Math.random() * 80 - 40) + "px";
            const size = 14 + Math.random() * 12;

            petal.style.left = startLeft + "vw";
            petal.style.fontSize = size + "px";
            petal.style.setProperty("--drift", drift);
            petal.style.animationDuration = duration + "s";

            petalsContainer.appendChild(petal);

            setTimeout(function () {
                petal.remove();
            }, duration * 1000 + 200);

        }

        // Gentle, occasional petals — not a snowstorm
        setInterval(spawnPetal, 1400);
        spawnPetal();

    }

});
