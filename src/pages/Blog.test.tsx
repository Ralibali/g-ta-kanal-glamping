import { render, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { ArticleBlock } from "@/components/EditorialBody";
import { blogPosts } from "@/data/blogPosts";
import Blog from "./Blog";
import BlogPost from "./BlogPost";
import BoendeGotaKanal from "./BoendeGotaKanal";

function page(path: string) {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/blogg" element={<Blog />} />
          <Route path="/blogg/:slug" element={<BlogPost />} />
          <Route path="/boende-gota-kanal" element={<BoendeGotaKanal />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  ).container.querySelector("main")!;
}

const rawMarkdown = /\[[^\]]+\]\(|\*\*|## /;

describe("guide links and excerpts", () => {
  it("uses readable excerpts without nested links in the blog cards", () => {
    const listing = page("/blogg");
    expect(listing.querySelectorAll("article")).toHaveLength(blogPosts.length);
    expect(listing.querySelector("article a")).toBeNull();
    expect(listing.textContent).not.toMatch(rawMarkdown);
  });

  it.each(blogPosts.map(post => post.slug))("renders %s without raw markdown", slug => {
    const article = page("/blogg/" + slug).querySelector("article")!;
    expect(article.textContent).not.toMatch(rawMarkdown);
    expect(article.textContent).not.toMatch(/frukost vid kanalen|säsongen löper (från )?maj/i);
    expect(article.querySelector("li:not(ul > li)")).toBeNull();
  });

  it("keeps the two introduction paragraphs before the parish and church village links", () => {
    const article = page("/blogg/vreta-kloster-kyrka-ruin-besok").querySelector("article")!;
    const intro = article.querySelectorAll(":scope > div > p");
    expect(intro).toHaveLength(2);
    expect(intro[0]).toHaveTextContent(/^Vreta klosters kyrka och klosterruin/);
    expect(intro[1]).toHaveTextContent(/^Ett enkelt sätt/);

    const section = article.querySelector("section")!;
    expect(intro[1]).toAppearBefore(section);
    const [visit, village] = section.querySelectorAll("p");
    expect(visit).toHaveTextContent("Börja med församlingens besöksinformation.");
    expect(within(visit).getByRole("link", { name: "församlingens besöksinformation" }))
      .toHaveAttribute("href", "https://www.svenskakyrkan.se/vretakloster/vreta-klosters-kyrka");
    expect(within(village).getByRole("link", { name: "Svenska kyrkans beskrivning av kyrkbyn" }))
      .toHaveAttribute("href", "https://www.svenskakyrkan.se/linkoping/vreta-klosters-kyrkby");
  });

  it("links pet fees to booking for all three tents", () => {
    const article = page("/blogg/glamping-med-hund-fragor-fore-bokning").querySelector("article")!;
    expect(article).toHaveTextContent("alla tre glampingtälten");
    expect(article.querySelector('a[href="/boka#priser"]')).toBeInTheDocument();
  });

  it("keeps a space before links in the Göta kanal guide", () => {
    const guide = page("/boende-gota-kanal");
    expect(guide).toHaveTextContent("på utflykter i Östergötland med Berg som bas.");
    expect(guide).toHaveTextContent("En vardagsnatt för familjen kostar 2 653 kr.");
    expect(guide).toHaveTextContent("Två vardagsnätter i samma bokning kostar 4 648 kr totalt.");
    expect(guide.querySelector('a[href="/glamping-ostergotland"]')!.previousSibling?.textContent).toMatch(/på $/);
  });

  it("keeps bold and plain bullets, and only links to web URLs or local paths", () => {
    const text = "- **Läs** [här](/boka)\n- <i>Text</i> [fel](javascript:bad) [fel](//bad.test)";
    const { container } = render(<ArticleBlock text={text} />);
    expect(container.querySelectorAll("ul > li")).toHaveLength(2);
    expect(container.querySelector("strong")).toHaveTextContent("Läs");
    expect(container.querySelectorAll("a")).toHaveLength(1);
    expect(container.querySelector("a")).toHaveAttribute("href", "/boka");
    expect(container.querySelector("i")).toBeNull();
  });
});
