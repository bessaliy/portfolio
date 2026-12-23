import {type ReactElement, useEffect, useRef, useState} from "react";
import {Link, useParams} from "react-router-dom";

import {AppRoute, projectCategoryName} from "../../const.ts";
import {Projects} from "../../data/project_data.ts";
import fallbackProjectImage from "../../img/projects/sedona/sedona-main-img.png";

const techStackClassName = {
    HTML: 'html',
    CSS: 'css',
    JavaScript: 'javascript',
    TypeScript: 'typescript',
    React: 'react',
    Redux: 'redux',
    Jest: 'jest',
    'Next.js': 'next',
    Figma: 'figma',
} as const;

function renderParagraphs(text: string): ReactElement[] {
    return text
        .split('\n')
        .filter((paragraph) => paragraph.trim().length > 0)
        .map((paragraph) => (
            <p className="text" key={paragraph}>
                {paragraph}
            </p>
        ));
}

function ProjectPage(): ReactElement {
    const {id} = useParams();
    const [activeScreenshotIndex, setActiveScreenshotIndex] = useState<number | null>(null);
    const [canScrollScreenshotsBack, setCanScrollScreenshotsBack] = useState(false);
    const [canScrollScreenshotsForward, setCanScrollScreenshotsForward] = useState(false);
    const screenshotListRef = useRef<HTMLUListElement>(null);
    const project = Projects.find((item) => item.id === id);
    const coverImage = project?.coverImage || project?.galleryImages[0] || fallbackProjectImage;
    const galleryImages = project?.galleryImages.filter(Boolean) ?? [];
    const screenshots = galleryImages.length > 0 ? galleryImages : [coverImage];
    const activeScreenshot = activeScreenshotIndex === null ? null : screenshots[activeScreenshotIndex];

    const updateScreenshotScrollState = () => {
        const screenshotList = screenshotListRef.current;

        if (!screenshotList) {
            return;
        }

        const maxScrollLeft = screenshotList.scrollWidth - screenshotList.clientWidth;

        setCanScrollScreenshotsBack(screenshotList.scrollLeft > 1);
        setCanScrollScreenshotsForward(screenshotList.scrollLeft < maxScrollLeft - 1);
    };

    useEffect(() => {
        if (activeScreenshotIndex === null) {
            return;
        }

        const handleEscapeKey = (evt: KeyboardEvent) => {
            if (evt.key === 'Escape') {
                setActiveScreenshotIndex(null);
            }
        };

        document.addEventListener('keydown', handleEscapeKey);

        return () => {
            document.removeEventListener('keydown', handleEscapeKey);
        };
    }, [activeScreenshotIndex]);

    useEffect(() => {
        updateScreenshotScrollState();

        const screenshotList = screenshotListRef.current;

        if (!screenshotList) {
            return;
        }

        screenshotList.addEventListener('scroll', updateScreenshotScrollState);
        window.addEventListener('resize', updateScreenshotScrollState);

        return () => {
            screenshotList.removeEventListener('scroll', updateScreenshotScrollState);
            window.removeEventListener('resize', updateScreenshotScrollState);
        };
    }, [screenshots.length]);

    if (!project) {
        return (
            <main className="main-container project-page">
                <h1 className="content-header">Project not found</h1>
                <Link to={AppRoute.ProjectsList} className="button-regular">
                    &larr; Back to the list
                </Link>
            </main>
        );
    }

    const currentProjectIndex = Projects.findIndex((item) => item.id === project.id);
    const nextProject = Projects[(currentProjectIndex + 1) % Projects.length];

    const handleGalleryScrollBackClick = () => {
        screenshotListRef.current?.scrollBy({
            left: -screenshotListRef.current.clientWidth,
            behavior: 'smooth',
        });
    };

    const handleGalleryScrollForwardClick = () => {
        screenshotListRef.current?.scrollBy({
            left: screenshotListRef.current.clientWidth,
            behavior: 'smooth',
        });
    };

    const handlePreviousScreenshotClick = () => {
        setActiveScreenshotIndex((currentIndex) => {
            if (currentIndex === null) {
                return null;
            }

            return currentIndex === 0 ? screenshots.length - 1 : currentIndex - 1;
        });
    };

    const handleNextScreenshotClick = () => {
        setActiveScreenshotIndex((currentIndex) => {
            if (currentIndex === null) {
                return null;
            }

            return currentIndex === screenshots.length - 1 ? 0 : currentIndex + 1;
        });
    };

    return (
        <main className="main-container project-page">
            <section className="project-hero">
                <section className="project-intro card card-dark">
                    <h1 className="project-title">{project.title}</h1>
                    <p className="project-category">//{projectCategoryName[project.category]}</p>
                    <p className="text">
                        {project.shortDescription}
                    </p>

                    <div className="project-actions">
                        <a
                            href={project.liveUrl}
                            className="project-button"
                            target="_blank"
                            rel="noreferrer"
                        >
                            See live &rarr;
                        </a>
                        <a
                            href={project.githubUrl}
                            className="project-button project-code-button"
                            target="_blank"
                            rel="noreferrer"
                        >
                            View code
                        </a>
                    </div>

                    <section className="project-stack">
                        <h2 className="project-section-label">Tech stack</h2>
                        <ul className="project-stack-list">
                            {project.stack.map((stackItem) => (
                                <li
                                    className={`tech-stack-list-item ${techStackClassName[stackItem as keyof typeof techStackClassName]}`}
                                    key={stackItem}
                                >
                                    <span className="visually-hidden">{stackItem}</span>
                                </li>
                            ))}
                        </ul>
                    </section>
                </section>

                <div className="project-preview">
                    <img
                        src={coverImage}
                        alt={`${project.title} preview`}
                        className="project-preview-image"
                    />
                    <p className="project-note">{project.note}</p>
                </div>
            </section>

            <section className="project-details">
                <article className="project-info-card project-content-section card-stack card card-light">
                    <h2 className="content-header info-header">About the project</h2>
                    {renderParagraphs(project.about)}
                </article>

                <article className="challenge-card project-content-section card-stack card card-dark">
                    <h2 className="content-header info-header">The challenge</h2>
                    {renderParagraphs(project.challenge)}
                </article>
            </section>

            <section className="project-screenshots project-content-section">
                <h2 className="content-header project-screenshots-title">Screenshots</h2>
                <ul className="project-screenshot-list" ref={screenshotListRef}>
                    {screenshots.map((image, index) => (
                        <li className="project-screenshot-item" key={image}>
                            <button
                                className="project-screenshot-button"
                                type="button"
                                onClick={() => setActiveScreenshotIndex(index)}
                                aria-label={`Open ${project.title} screenshot ${index + 1}`}
                            >
                                <img
                                    src={image}
                                    alt={`${project.title} screenshot ${index + 1}`}
                                    className="project-screenshot-image"
                                />
                            </button>
                        </li>
                    ))}
                </ul>
                {canScrollScreenshotsBack && (
                    <button
                        className="gallery-scroll-button gallery-scroll-button-prev"
                        type="button"
                        aria-label="Show previous screenshots"
                        onClick={handleGalleryScrollBackClick}
                    >
                        &larr;
                    </button>
                )}
                {canScrollScreenshotsForward && (
                    <button
                        className="gallery-scroll-button gallery-scroll-button-next"
                        type="button"
                        aria-label="Show next screenshots"
                        onClick={handleGalleryScrollForwardClick}
                    >
                        &rarr;
                    </button>
                )}
            </section>

            {activeScreenshot && (
                <div
                    className="screenshot-modal"
                    role="dialog"
                    aria-modal="true"
                    aria-label={`${project.title} screenshot preview`}
                    onClick={() => setActiveScreenshotIndex(null)}
                >
                    {screenshots.length > 1 && (
                        <button
                            className="screenshot-modal-arrow screenshot-modal-arrow-prev"
                            type="button"
                            aria-label="Show previous screenshot"
                            onClick={(evt) => {
                                evt.stopPropagation();
                                handlePreviousScreenshotClick();
                            }}
                        >
                            &larr;
                        </button>
                    )}
                    <button
                        className="screenshot-modal-close"
                        type="button"
                        aria-label="Close screenshot preview"
                        onClick={() => setActiveScreenshotIndex(null)}
                    >
                        &times;
                    </button>
                    <img
                        src={activeScreenshot}
                        alt={`${project.title} enlarged screenshot`}
                        className="screenshot-modal-image"
                        onClick={(evt) => evt.stopPropagation()}
                    />
                    {screenshots.length > 1 && (
                        <button
                            className="screenshot-modal-arrow screenshot-modal-arrow-next"
                            type="button"
                            aria-label="Show next screenshot"
                            onClick={(evt) => {
                                evt.stopPropagation();
                                handleNextScreenshotClick();
                            }}
                        >
                            &rarr;
                        </button>
                    )}
                </div>
            )}

            <section className="project-summary">
                <article className="lessons-learned-card project-content-section card-stack card card-dark">
                    <h2 className="content-header">Lessons learned</h2>
                    {renderParagraphs(project.lessonLearned)}
                </article>

                <article className="project-highlights">
                    <h2 className="project-highlights-title">Highlights</h2>
                    <ul className="project-highlight-list">
                        {project.highlights.map((highlight) => (
                            <li className="decorated-text" key={highlight}>
                                {highlight}
                            </li>
                        ))}
                    </ul>
                </article>

                <article className="project-info-card project-content-section card-stack card card-light">
                    <h2 className="content-header">What I did</h2>
                    <ul className="project-work-list">
                        {project.whatIDid.map((workItem) => (
                            <li className="text" key={workItem}>
                                {workItem}
                            </li>
                        ))}
                    </ul>
                </article>
            </section>

            <div className="project-navigation">
                <Link to={AppRoute.ProjectsList} className="button-regular">&larr; Back to the list</Link>
                <Link to={`/project/${nextProject.id}`} className="button-regular">Next project &rarr;</Link>
            </div>
        </main>
    );
}

export default ProjectPage;
