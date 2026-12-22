// Decorative when used beside the existing SlideActor wordmark.
export function SlideActorMark({size = 24, className}) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className}
      fill="currentColor" stroke="none" focusable="false" aria-hidden="true">
      <path d="M19.226414 87L21 87Q52 87 52 65C52 50 34 50 34 36C34 25 43 18 51 13L36 13C23.179827 17.273392 14.012029 33.964851 4.750679 68.068954C3.5262311 72.577873 4.472733 77.399872 7.3107572 81.111374C10.148781 84.822884 14.554191 87 19.226414 87Z" />
      <path d="M80.77359 13L79 13Q48 13 48 35C48 50 66 50 66 64C66 75 57 82 49 87L64 87C76.820175 82.726608 85.987968 66.035149 95.249321 31.931047C96.47377 27.422125 95.527267 22.60013 92.68924 18.888626C89.851219 15.17712 85.445808 13 80.77359 13Z" />
    </svg>
  )
}
