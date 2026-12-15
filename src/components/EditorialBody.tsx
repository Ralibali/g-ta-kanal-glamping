type Article = {
  intro: string;
  sections: { heading: string; content: string }[];
};

// Both article formats use inline links and bold text. Keep other text escaped by React.
function inline(text: string) {
  return text.split(/(\[[^\]]+\]\([^\s)]+\)|\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong className="text-foreground" key={index}>{part.slice(2, -2)}</strong>;
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!link) return part;
    const [, label, href] = link;
    if (!/^(?:https?:\/\/|\/(?![/\\]))/i.test(href)) return label;
    return <a className="underline underline-offset-4" key={index} href={href}>{label}</a>;
  });
}

export function ArticleBlock({ text, className }: { text: string; className?: string }) {
  if (text.startsWith("- ")) {
    return <ul className="list-disc pl-6 my-5 space-y-2">
      {text.split("\n").map((line, index) => <li key={index}>{inline(line.replace(/^- /, ""))}</li>)}
    </ul>;
  }
  return <p className={className}>{inline(text)}</p>;
}

function paragraphs(text: string, className: string) {
  return text.trim().split(/\n\s*\n/).map((block, index) =>
    <ArticleBlock key={index} text={block} className={className} />
  );
}

export function EditorialBody({ article }: { article: Article }) {
  return <div className="text-base leading-8">
    {paragraphs(article.intro, "mb-8 text-lg")}
    {article.sections.map(section => <section className="mt-10" key={section.heading}>
      <h2 className="text-2xl font-semibold leading-tight mb-4">{section.heading}</h2>
      {paragraphs(section.content, "mb-5")}
    </section>)}
  </div>;
}
