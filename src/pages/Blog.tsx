import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PageHead, { JsonLd } from "@/components/SiteMetaManager";
import { Link } from "react-router-dom";
import { ArrowLeft, Clock } from "lucide-react";
import { blogPosts } from "@/data/blogPosts";

const SITE = "https://goglampingsweden.se";

const Blog = () => {

  return (
    <div className="canal-reading min-h-screen">
      <div className="h-16"><Navbar solid /></div>
      <PageHead title="Guider till Bergs slussar och Göta kanal" description="Planera en utflykt till Bergs slussar. Hitta lokala promenader, matställen och praktiska råd inför en natt vid Göta kanal." />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Hem", item: SITE + "/" },
        { "@type": "ListItem", position: 2, name: "Guider", item: SITE + "/blogg" },
      ] }} />
      <main id="main-content" tabIndex={-1}>
      {/* Header */}
      <div className="bg-primary text-primary-foreground py-20 md:py-28">
        <div className="container max-w-4xl">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-primary-foreground/95 hover:text-primary-foreground/80 text-sm mb-8 transition-colors"
          >
            <ArrowLeft size={14} />
            Tillbaka till startsidan
          </Link>
          <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">
            Guider till Bergs slussar och Göta kanal
          </h1>
          <p className="text-primary-foreground/95 text-lg max-w-xl">
            Inspiration, tips och berättelser från vår glamping vid Göta kanal.
          </p>
        </div>
      </div>

      {/* Posts */}
      <div className="container max-w-4xl py-16 md:py-24">
        <div className="flex flex-col gap-12">
          {[...blogPosts].sort((a, b) => b.date.localeCompare(a.date)).map((post) => (
            <Link
              key={post.slug}
              to={`/blogg/${post.slug}`}
              className="group"
            >
              <article className="grid md:grid-cols-5 gap-6 md:gap-8">
                <div className="md:col-span-2 aspect-[4/3] rounded-2xl overflow-hidden">
                  <img
                    src={post.heroImage}
                    alt={post.heroAlt ?? post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
                <div className="md:col-span-3 flex flex-col justify-center">
                  <div className="flex items-center gap-3 text-sm text-muted-foreground mb-3">
                    <time dateTime={post.date}>
                      {new Date(post.date).toLocaleDateString("sv-SE", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </time>
                    <span className="flex items-center gap-1">
                      <Clock size={13} />
                      {post.readTime}
                    </span>
                  </div>
                  <h2 className="font-serif text-xl md:text-2xl font-bold text-foreground mb-3 group-hover:text-accent transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {post.excerpt}
                  </p>
                  <span className="text-accent font-medium text-sm mt-4 group-hover:underline">
                    Läs mer →
                  </span>
                </div>
              </article>
            </Link>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="bg-secondary py-16">
        <div className="container max-w-2xl text-center">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-4">
            Redo att uppleva det själv?
          </h2>
          <p className="text-muted-foreground mb-8">
            Välj datum och se vilka av de tre tälten som är lediga.
          </p>
          <Link
            to="/boka"
            className="inline-block bg-accent text-accent-foreground px-10 py-4 rounded-full font-semibold hover:scale-105 transition-transform shadow-md"
          >
            Se lediga tält och datum →
          </Link>
        </div>
      </div>
      </main>
      <Footer />
    </div>
  );
};

export default Blog;
