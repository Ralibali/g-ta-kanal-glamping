import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import editorialArticles from '@/content/editorial/articles.json';
import { ArticleBlock, EditorialBody } from '@/components/EditorialBody';
import NotFound from "./NotFound";
import PageHead, { JsonLd, PrivateHead } from "@/components/SiteMetaManager";
import { brand } from "@/data/lodging";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Clock } from "lucide-react";
import { blogPosts } from "@/data/blogPosts";
import { smallPhotos } from "@/data/photoSizes";

function photoSet(src: string) {
  const small = smallPhotos[src];
  return small ? `${small} 720w, ${src} 1080w` : undefined;
}

const SITE = "https://goglampingsweden.se";

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = blogPosts.find((p) => p.slug === slug);
  const editorialArticle = editorialArticles.find(p => p.slug === slug);
  const contactGuide = editorialArticle?.ctaHref === "/kontakt";

  const canonical = post ? `${SITE}/blogg/${post.slug}` : `${SITE}/blogg`;

  if (!post) return <><PrivateHead /><NotFound /></>;


  const renderContent = (content: string) => {
    const blocks = content.trim().split(/\n\s*\n/);
    const elements: JSX.Element[] = [];
    let imageIndex = 0;

    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i];

      if (block.startsWith("## ")) {
        if (imageIndex < post.images.length && elements.length > 2) {
          elements.push(
            <img
              key={`img-${imageIndex}`}
              src={post.images[imageIndex]}
              srcSet={photoSet(post.images[imageIndex])}
              sizes="(min-width: 800px) 768px, calc(100vw - 40px)"
              alt={post.imageAlts?.[imageIndex] ?? block.slice(3)}
              className="rounded-2xl w-full my-8"
              loading="lazy"
            />
          );
          imageIndex++;
        }
        elements.push(
          <h2
            key={`h-${i}`}
            className="font-serif text-2xl font-bold text-foreground mt-10 mb-4"
          >
            {block.slice(3)}
          </h2>
        );
      } else if (block.startsWith("### ")) {
        elements.push(
          <h3 key={`h-${i}`} className="font-serif text-xl font-bold text-foreground mt-8 mb-3">{block.slice(4)}</h3>
        );
      } else {
        elements.push(
          <ArticleBlock key={i} text={block} className="text-muted-foreground leading-relaxed mb-4" />
        );
      }
    }

    return elements;
  };

  return (
    <div className="canal-reading min-h-screen">
      <div className="h-16"><Navbar solid /></div>
      <PageHead title={post.title} description={post.metaDescription} article image={post.heroImage} imageAlt={post.heroAlt} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title,
        author: { "@type": "Organization", name: brand }, publisher: { "@type": "Organization", name: brand },
        datePublished: post.date, dateModified: post.updated ?? post.date, mainEntityOfPage: canonical,
        image: new URL(post.heroImage, SITE).href, inLanguage: "sv" }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement:
        [["Hem", SITE + "/"], ["Blogg", SITE + "/blogg"], [post.title, canonical]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) }} />
      <main id="main-content" tabIndex={-1}>
      {/* Hero */}
      <div className="canal-guide-hero">
        <img
          src={post.heroImage}
          srcSet={photoSet(post.heroImage)}
          // Phones take the small file; at 412 px wide 100vw is one pixel too many for it.
          sizes="(max-width: 500px) 400px, 100vw"
          fetchPriority="high"
          alt={post.heroAlt ?? post.title}
          className="w-full h-full object-cover"
        />
        <div className="w-full px-5 pb-8 pt-20 md:px-12 md:pb-12">
          <div className="container max-w-3xl">
            <Link
              to="/blogg"
              className="inline-flex items-center gap-2 text-primary-foreground/95 hover:text-primary-foreground/90 text-sm mb-4 transition-colors"
            >
              <ArrowLeft size={14} />
              Alla inlägg
            </Link>
            <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground leading-tight mb-4">
              {post.title}
            </h1>
            <div className="flex items-center gap-3 text-sm text-primary-foreground/95">
              <time dateTime={post.date}>
                {new Date(post.date).toLocaleDateString("sv-SE", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  timeZone: "UTC",
                })}
              </time>
              <span className="flex items-center gap-1">
                <Clock size={13} />
                {post.readTime}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <article className="container max-w-3xl py-12 md:py-20">
        {post.updated && <p className="mb-6 text-sm text-muted-foreground">Uppdaterad <time dateTime={post.updated}>{new Intl.DateTimeFormat("sv-SE", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(post.updated))}</time></p>}
        {editorialArticle ? <EditorialBody article={editorialArticle} /> : renderContent(post.content)}
        {editorialArticle && <p className="mt-6 text-sm text-muted-foreground">Guiden har tagits fram med AI-stöd.</p>}
      </article>

      {/* CTA */}
      <div className="bg-primary py-16">
        <div className="container max-w-2xl text-center">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-primary-foreground mb-4">
            {contactGuide ? "Fråga oss före bokningen" : "Sugen på att uppleva det själv?"}
          </h2>
          <p className="text-primary-foreground/95 mb-8">
            {contactGuide ? "Skriv vilka datum och vilket tält du funderar på." : "Boka din glampingvistelse vid Bergs Slussar och Göta kanal."}
          </p>
          <Link
            to={editorialArticle?.ctaHref ?? "/boka"}
            className="inline-block bg-accent text-accent-foreground px-10 py-4 rounded-full font-semibold hover:scale-105 transition-transform shadow-md"
          >
            {editorialArticle?.ctaLabel ?? "Se lediga tält och datum"} →
          </Link>
        </div>
      </div>
      </main>
      <Footer />
    </div>
  );
};

export default BlogPost;
