/* =========================================================
   OLIVE CHAKRABORTY — SHARED WEBSITE SCRIPT
   ========================================================= */

document.documentElement.classList.add("animations-enabled");   

document.addEventListener("DOMContentLoaded", () => {
  initialiseRevealAnimations();
  initialiseLatticeBackground();
  highlightCurrentNavigationLink();
});

/* =========================================================
   SCROLL REVEAL
   ========================================================= */

function initialiseRevealAnimations() {
  const revealElements = document.querySelectorAll(".reveal");

  if (!revealElements.length) {
    return;
  }

  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((element) => {
      element.classList.add("active");
    });

    return;
  }

  const observer = new IntersectionObserver(
    (entries, revealObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("active");
        revealObserver.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px"
    }
  );

  revealElements.forEach((element, index) => {
    /*
     * Adds a small stagger without requiring separate CSS classes.
     * The delay is capped so large lists do not animate too slowly.
     */
    const delay = Math.min(index * 40, 240);

    element.style.transitionDelay = `${delay}ms`;
    observer.observe(element);
  });
}

/* =========================================================
   CURRENT NAVIGATION LINK
   ========================================================= */

function highlightCurrentNavigationLink() {
  const currentPage =
    window.location.pathname.split("/").pop() || "index.html";

  const navigationLinks = document.querySelectorAll(
    ".nav-links a"
  );

  navigationLinks.forEach((link) => {
    const linkPage =
      link.getAttribute("href")?.split("/").pop();

    if (linkPage !== currentPage) {
      return;
    }

    link.classList.add("active");
    link.setAttribute("aria-current", "page");
  });
}

/* =========================================================
   LATTICE BACKGROUND
   ========================================================= */

function initialiseLatticeBackground() {
  const canvas = document.getElementById("lattice");

  if (!canvas) {
    return;
  }

  const context = canvas.getContext("2d");

  if (!context) {
    return;
  }

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const configuration = {
    horizontalPoints: 24,
    verticalPoints: 16,
    movementSpeed: prefersReducedMotion ? 0 : 0.006,
    horizontalJitter: 0.009,
    verticalJitter: 0.007,
    pointRadius: 1.25,
    lineWidth: 0.65
  };

  let canvasWidth = 0;
  let canvasHeight = 0;
  let animationFrameId = null;
  let animationTime = 0;
  let latticePoints = [];

  function resizeCanvas() {
    const devicePixelRatio = Math.min(
      window.devicePixelRatio || 1,
      2
    );

    canvasWidth = window.innerWidth;
    canvasHeight = window.innerHeight;

    canvas.width = Math.floor(
      canvasWidth * devicePixelRatio
    );

    canvas.height = Math.floor(
      canvasHeight * devicePixelRatio
    );

    canvas.style.width = `${canvasWidth}px`;
    canvas.style.height = `${canvasHeight}px`;

    context.setTransform(
      devicePixelRatio,
      0,
      0,
      devicePixelRatio,
      0,
      0
    );

    createLatticePoints();
  }

  function createLatticePoints() {
    latticePoints = [];

    for (
      let column = 0;
      column <= configuration.horizontalPoints;
      column += 1
    ) {
      for (
        let row = 0;
        row <= configuration.verticalPoints;
        row += 1
      ) {
        latticePoints.push({
          baseX:
            column / configuration.horizontalPoints,
          baseY:
            row / configuration.verticalPoints,
          phase:
            Math.random() * Math.PI * 2
        });
      }
    }
  }

  function getPointIndex(column, row) {
    return (
      column *
        (configuration.verticalPoints + 1) +
      row
    );
  }

  function calculatePosition(point) {
    const horizontalMovement =
      Math.sin(
        animationTime * 0.75 + point.phase
      ) * configuration.horizontalJitter;

    const verticalMovement =
      Math.cos(
        animationTime * 0.55 +
        point.phase * 1.25
      ) * configuration.verticalJitter;

    return {
      x:
        (point.baseX + horizontalMovement) *
        canvasWidth,
      y:
        (point.baseY + verticalMovement) *
        canvasHeight
    };
  }

  function drawConnection(
    startPosition,
    endPosition,
    opacity
  ) {
    context.beginPath();
    context.moveTo(
      startPosition.x,
      startPosition.y
    );

    context.lineTo(
      endPosition.x,
      endPosition.y
    );

    context.strokeStyle =
      `rgba(67, 56, 202, ${opacity})`;

    context.lineWidth =
      configuration.lineWidth;

    context.stroke();
  }

  function drawPoint(position, opacity) {
    context.beginPath();

    context.arc(
      position.x,
      position.y,
      configuration.pointRadius,
      0,
      Math.PI * 2
    );

    context.fillStyle =
      `rgba(67, 56, 202, ${opacity})`;

    context.fill();
  }

  function drawLattice() {
    context.clearRect(
      0,
      0,
      canvasWidth,
      canvasHeight
    );

    animationTime += configuration.movementSpeed;

    for (
      let column = 0;
      column <= configuration.horizontalPoints;
      column += 1
    ) {
      for (
        let row = 0;
        row <= configuration.verticalPoints;
        row += 1
      ) {
        const pointIndex =
          getPointIndex(column, row);

        const point =
          latticePoints[pointIndex];

        const position =
          calculatePosition(point);

        if (
          column <
          configuration.horizontalPoints
        ) {
          const rightNeighbourIndex =
            getPointIndex(column + 1, row);

          const rightNeighbourPosition =
            calculatePosition(
              latticePoints[rightNeighbourIndex]
            );

          const horizontalOpacity =
            0.08 +
            0.025 *
              Math.sin(
                animationTime +
                point.phase
              );

          drawConnection(
            position,
            rightNeighbourPosition,
            horizontalOpacity
          );
        }

        if (
          row <
          configuration.verticalPoints
        ) {
          const lowerNeighbourIndex =
            getPointIndex(column, row + 1);

          const lowerNeighbourPosition =
            calculatePosition(
              latticePoints[lowerNeighbourIndex]
            );

          const verticalOpacity =
            0.055 +
            0.02 *
              Math.cos(
                animationTime * 0.8 +
                point.phase
              );

          drawConnection(
            position,
            lowerNeighbourPosition,
            verticalOpacity
          );
        }

        const pointOpacity =
          0.13 +
          0.05 *
            Math.sin(
              animationTime * 1.2 +
              point.phase
            );

        drawPoint(
          position,
          pointOpacity
        );
      }
    }

    if (!prefersReducedMotion) {
      animationFrameId =
        window.requestAnimationFrame(
          drawLattice
        );
    }
  }

  function handleVisibilityChange() {
    if (prefersReducedMotion) {
      return;
    }

    if (document.hidden) {
      if (animationFrameId) {
        window.cancelAnimationFrame(
          animationFrameId
        );
      }

      animationFrameId = null;
      return;
    }

    if (!animationFrameId) {
      drawLattice();
    }
  }

  let resizeTimeout;

  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimeout);

    resizeTimeout = window.setTimeout(
      resizeCanvas,
      150
    );
  });

  document.addEventListener(
    "visibilitychange",
    handleVisibilityChange
  );

  resizeCanvas();
  drawLattice();
}

