export function quoteLabel(quoteType: string) {
  switch (quoteType) {
    case "direct":
      return "Direct quotation";
    case "paraphrase":
      return "Paraphrase — not a verbatim quotation";
    case "principle":
      return "Sourced principle — not a verbatim quotation";
    default:
      return "Original observation";
  }
}

export function certaintyLabel(certainty: string) {
  switch (certainty) {
    case "verified":
      return "Source checked against the cited text or record";
    case "probable":
      return "Attribution is probable; the exact wording or first source is not fully settled";
    case "uncertain":
      return "Attribution is uncertain — treat this as a reported saying, not a settled quotation";
    default:
      return "Not a quotation";
  }
}

export function verificationLabel(status: string) {
  switch (status) {
    case "verified":
      return null;
    case "needs_review":
      return "This piece is awaiting editorial verification. It is shown with its sources so you can judge it, and it is not treated as settled.";
    default:
      return "This draft was produced with a language model and is unverified. It is kept out of the daily rotation unless the curated library cannot supply a thought.";
  }
}
