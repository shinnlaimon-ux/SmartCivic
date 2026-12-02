export function ComplaintTimeline({ steps = [] }) {
  return (
    <div className="tl">
      {steps.map((step, index) => (
        <div key={`${step.stage}-${index}`}>
          <b>{step.stage}</b>
          <p>
            {step.timestamp}
            {step.note ? ` · ${step.note}` : ''}
          </p>
        </div>
      ))}
    </div>
  );
}
