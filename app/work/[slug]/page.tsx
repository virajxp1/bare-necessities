import type { Metadata } from "next";
import { pageMetadata } from "@/app/page-metadata";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllProjects, getProject } from "@/content/lib";
import { getProjectStatus, splitTitle } from "@/components/living-index/page-utils";

type WorkProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getAllProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: WorkProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) {
    return { title: "Project not found · bare-necessities.studio" };
  }

  return pageMetadata(
    `${project.title} · bare-necessities.studio`,
    project.summary,
    `/work/${slug}/`,
  );
}

export default async function WorkProjectPage({
  params,
}: WorkProjectPageProps) {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) {
    notFound();
  }

  const [head, tail] = splitTitle(project.title);
  const status = getProjectStatus(project);

  return (
    <div className="li-root li-page">
      <section className="li-shell li-detail">
        <div className="li-detail__backbar">
          <nav className="li-breadcrumb" aria-label="Breadcrumb">
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-hidden>›</li>
              <li>
                <Link href="/work">Work</Link>
              </li>
              <li aria-hidden>›</li>
              <li>
                <span aria-current="page">{project.title}</span>
              </li>
            </ol>
          </nav>
          <span className="li-mono-eyebrow">{project.year}</span>
        </div>

        <div className="li-detail__hero">
          <div>
            <div className="li-pagehead__eyebrow">
              <span className="li-pill">Project note</span>
              <span className="li-mono-eyebrow li-eyebrow-dot">
                {status.label}
              </span>
            </div>

            <h1 className="li-detail__title">
              {head}
              <em>{tail}</em>
            </h1>

            <p className="li-detail__summary">{project.summary}</p>
          </div>

          <aside className="li-sidecard">
            <div className="li-sidecard__section">
              <span className="li-sidecard__label">Shipped</span>
              <strong>{project.year}</strong>
            </div>
            <div className="li-sidecard__section">
              <span className="li-sidecard__label">Stack</span>
              <p>{project.tags.join(" · ")}</p>
            </div>
            {project.projectUrl || project.repoUrl ? (
              <div className="li-sidecard__section">
                <span className="li-sidecard__label">Links</span>
                <div className="li-sidecard__actions">
                  {project.projectUrl ? (
                    <a
                      href={project.projectUrl}
                      target={project.projectUrl.startsWith("/") ? undefined : "_blank"}
                      rel={
                        project.projectUrl.startsWith("/")
                          ? undefined
                          : "noopener noreferrer"
                      }
                      className="li-btn li-btn--primary"
                    >
                      Live build{" "}
                      <span className="li-arrow">
                        {project.projectUrl.startsWith("/") ? "→" : "↗"}
                      </span>
                    </a>
                  ) : null}
                  {project.repoUrl ? (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="li-btn"
                    >
                      Source <span className="li-arrow">↗</span>
                    </a>
                  ) : null}
                </div>
              </div>
            ) : null}
          </aside>
        </div>

        <div className="li-detail__body">
          <div
            className="li-prose li-prose--article"
            dangerouslySetInnerHTML={{ __html: project.html }}
          />
        </div>

        <footer className="li-detail__footer">
          <span className="li-mono-eyebrow">End of project note</span>
          <Link href="/work" className="li-backlink">
            More from the archive <span aria-hidden>→</span>
          </Link>
        </footer>
      </section>
    </div>
  );
}
