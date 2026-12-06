import { useEffect, useRef, useState } from "react";
import { GUIDE_STEPS } from "./guideSteps.js";

export function GuideModal({ onClose }) {
  const [stepIndex, setStepIndex] = useState(0);
  const dialogRef = useRef(null);
  const step = GUIDE_STEPS[stepIndex];
  const isLast = stepIndex === GUIDE_STEPS.length - 1;

  useEffect(() => {
    dialogRef.current?.focus();
    function onKey(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="guide-backdrop">
      <div className="guide" role="dialog" aria-modal="true" aria-labelledby="guide-title" tabIndex={-1} ref={dialogRef}>
        <div className="guide-top">
          <span className="guide-count">
            {stepIndex + 1} of {GUIDE_STEPS.length}
          </span>
          <button type="button" className="button-link" onClick={onClose}>
            Skip
          </button>
        </div>
        <h2 id="guide-title">{step.title}</h2>
        <p>{step.body}</p>
        <div className="guide-dots" aria-hidden="true">
          {GUIDE_STEPS.map((item, index) => (
            <span key={item.title} className={index === stepIndex ? "guide-dot guide-dot--on" : "guide-dot"} />
          ))}
        </div>
        <div className="guide-actions">
          {stepIndex > 0 && (
            <button type="button" className="button button--ghost" onClick={() => setStepIndex(stepIndex - 1)}>
              Back
            </button>
          )}
          <button type="button" className="button" onClick={isLast ? onClose : () => setStepIndex(stepIndex + 1)}>
            {isLast ? "Start" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
