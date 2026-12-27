import { useEffect, useState } from 'react';

const CERTIFICATE_DB = 'KalkidanPortfolioDB';
const CERTIFICATE_STORE = 'certificates';

const skills = [
    {
        category: 'Frontend Development',
        icon: 'bi-window',
        items: ['HTML5', 'CSS3', 'JavaScript', 'React.js', 'Bootstrap'],
    },
    {
        category: 'Backend Development',
        icon: 'bi-server',
        items: ['PHP', 'Laravel', 'Node.js', 'REST APIs'],
    },
    {
        category: 'Database Management',
        icon: 'bi-database',
        items: ['MySQL', 'Database Design', 'SQL'],
    },
    {
        category: 'Tools & Technologies',
        icon: 'bi-tools',
        items: ['Git', 'GitHub', 'VS Code', 'XAMPP', 'Postman'],
    },
];

const projects = [
    {
        number: '01',
        name: 'EduSphere',
        category: 'Education Management',
        description:
            'A high-school management system designed to organize academic activities, student records, teachers, examinations, and school administration.',
        technologies: ['Laravel', 'PHP', 'MySQL', 'Bootstrap'],
        icon: 'bi-mortarboard',
        color: 'project-purple',
        status: 'FINISHED',
    },
    {
        number: '02',
        name: 'BUS BOOKING SYSTEM',
        category: 'BUS BOOKING MANAGEMENT',
        description:
            'A web-based Bus Booking System that allows passengers to search routes, view schedules, select seats, and book tickets online, while enabling administrators to manage buses, trips, and reservations.',
        technologies: ['Laravel', 'PHP', 'MySQL'],
        icon: 'bi-heart-pulse',
        color: 'project-pink',
        status: 'FINISHED',
    },
    {
        number: '02',
        name: 'MediTrack',
        category: 'Healthcare Management',
        description:
            'A healthcare management platform concept focused on organizing patient information and improving healthcare administration workflows.',
        technologies: ['Laravel', 'PHP', 'MySQL'],
        icon: 'bi-heart-pulse',
        color: 'project-pink',
        status: 'In Development',
    },
    {
        number: '03',
        name: 'CareerFlow',
        category: 'Career Management',
        description:
            'A career management platform concept designed to support career development, opportunities, and professional growth.',
        technologies: ['React.js', 'Laravel', 'MySQL'],
        icon: 'bi-briefcase',
        color: 'project-orange',
        status: 'In Development',
    },
    {
        number: '04',
        name: 'EstateFlow',
        category: 'Real Estate Management',
        description:
            'A real estate management platform concept for organizing property information and related management activities.',
        technologies: ['React.js', 'Laravel', 'MySQL'],
        icon: 'bi-buildings',
        color: 'project-blue',
        status: 'Planned',
    },
];

// CERTIFICATE DATABASE

function openCertificateDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(CERTIFICATE_DB, 1);

        request.onupgradeneeded = (event) => {
            const database = event.target.result;

            if (!database.objectStoreNames.contains(CERTIFICATE_STORE)) {
                database.createObjectStore(CERTIFICATE_STORE, {
                    keyPath: 'id',
                    autoIncrement: true,
                });
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function getCertificates() {
    const database = await openCertificateDB();

    return new Promise((resolve, reject) => {
        const transaction = database.transaction(
            CERTIFICATE_STORE,
            'readonly'
        );

        const request = transaction
            .objectStore(CERTIFICATE_STORE)
            .getAll();

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function saveCertificate(certificate) {
    const database = await openCertificateDB();

    return new Promise((resolve, reject) => {
        const transaction = database.transaction(
            CERTIFICATE_STORE,
            'readwrite'
        );

        const request = transaction
            .objectStore(CERTIFICATE_STORE)
            .add(certificate);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function deleteCertificate(id) {
    const database = await openCertificateDB();

    return new Promise((resolve, reject) => {
        const transaction = database.transaction(
            CERTIFICATE_STORE,
            'readwrite'
        );

        const request = transaction
            .objectStore(CERTIFICATE_STORE)
            .delete(id);

        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
}

function App() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [certificates, setCertificates] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [certificateError, setCertificateError] = useState('');

    const closeMenu = () => setMenuOpen(false);

    useEffect(() => {
        getCertificates()
            .then(setCertificates)
            .catch(() => {
                setCertificateError(
                    'Unable to load certificates in this browser.'
                );
            });
    }, []);

    const handleContact = (event) => {
        event.preventDefault();

        alert(
            'The contact form will be connected to the Laravel backend in a later step.'
        );
    };

    const handleCertificateUpload = async (event) => {
        const files = Array.from(event.target.files || []);

        if (!files.length) return;

        setCertificateError('');
        setUploading(true);

        try {
            for (const file of files) {
                const allowedTypes = [
                    'application/pdf',
                    'image/jpeg',
                    'image/png',
                ];

                if (!allowedTypes.includes(file.type)) {
                    throw new Error(
                        `${file.name} is not supported. Upload PDF, JPG, or PNG files.`
                    );
                }

                const certificate = {
                    name: file.name,
                    type: file.type,
                    size: file.size,
                    file,
                    uploadedAt: new Date().toISOString(),
                };

                await saveCertificate(certificate);
            }

            const updatedCertificates = await getCertificates();
            setCertificates(updatedCertificates);
        } catch (error) {
            setCertificateError(
                error.message || 'Certificate upload failed.'
            );
        } finally {
            setUploading(false);
            event.target.value = '';
        }
    };

    const handleCertificateDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this certificate?'
        );

        if (!confirmed) return;

        try {
            await deleteCertificate(id);

            const updatedCertificates = await getCertificates();
            setCertificates(updatedCertificates);
        } catch {
            setCertificateError('Unable to delete this certificate.');
        }
    };

    const openCertificate = (certificate) => {
        const fileUrl = URL.createObjectURL(certificate.file);
        window.open(fileUrl, '_blank', 'noopener,noreferrer');

        setTimeout(() => URL.revokeObjectURL(fileUrl), 60000);
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024 * 1024) {
            return `${(bytes / 1024).toFixed(1)} KB`;
        }

        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    return (
        <>
            {/* NAVIGATION */}

            <nav className="navbar navbar-expand-lg portfolio-navbar fixed-top">
                <div className="container">
                    <a className="navbar-brand portfolio-logo" href="#home">
                        KALKIDAN<span>.</span>
                    </a>

                    <button
                        className="navbar-toggler"
                        type="button"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Toggle navigation"
                    >
                        <i className="bi bi-list"></i>
                    </button>

                    <div
                        className={`collapse navbar-collapse ${
                            menuOpen ? 'show' : ''
                        }`}
                    >
                        <ul className="navbar-nav ms-auto align-items-lg-center">
                            {[
                                'Home',
                                'About',
                                'Skills',
                                'Projects',
                                'Education',
                                'Certificates',
                                'Contact',
                            ].map((item) => (
                                <li className="nav-item" key={item}>
                                    <a
                                        className="nav-link"
                                        href={`#${item.toLowerCase()}`}
                                        onClick={closeMenu}
                                    >
                                        {item}
                                    </a>
                                </li>
                            ))}

                            <li className="nav-item ms-lg-3">
                                <a
                                    href="/Kalkidan-Motbainor-CV.pdf"
                                    className="btn btn-primary contact-nav-btn"
                                    download
                                    onClick={closeMenu}
                                >
                                    <i className="bi bi-download me-2"></i>
                                    Download CV
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>

            {/* HOME SECTION */}

            <section id="home" className="hero-section">
                <div className="container">
                    <div className="row align-items-center min-vh-100">
                        <div className="col-lg-7">
                            <div className="hero-content">
                                <span className="availability-badge">
                                    <span className="availability-dot"></span>
                                    Software Engineering Student
                                </span>

                                <p className="hero-intro mt-4">
                                    HELLO, WELCOME TO MY PORTFOLIO
                                </p>

                                <h1>
                                    I'm
                                    <span className="gradient-text">
                                        {' '}KALKIDAN MOTBAINOR
                                    </span>
                                    <br />
                                    Building Digital Experiences.
                                </h1>

                                <p className="hero-description">
                                    I am an aspiring software engineer passionate
                                    about building practical software solutions,
                                    solving problems, and transforming ideas into
                                    meaningful digital experiences.
                                </p>

                                <div className="hero-buttons">
                                    <a
                                        href="#projects"
                                        className="btn btn-primary btn-lg"
                                    >
                                        Explore My Projects
                                        <i className="bi bi-arrow-up-right ms-2"></i>
                                    </a>

                                    <a
                                        href="#about"
                                        className="btn btn-outline-dark btn-lg"
                                    >
                                        More About Me
                                    </a>
                                </div>

                                <div className="mt-3">
                                    <a
                                        href="/Kalkidan-Motbainor-CV.pdf"
                                        className="btn btn-outline-primary"
                                        download
                                    >
                                        <i className="bi bi-file-earmark-pdf me-2"></i>
                                        Download My CV
                                    </a>
                                </div>

                                <div className="hero-socials">
                                    <span>Connect with me</span>

                                    <a
                                        href="https://github.com/"
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="GitHub"
                                    >
                                        <i className="bi bi-github"></i>
                                    </a>

                                    <a
                                        href="https://www.linkedin.com/"
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="LinkedIn"
                                    >
                                        <i className="bi bi-linkedin"></i>
                                    </a>

                                    <a href="#contact" aria-label="Contact">
                                        <i className="bi bi-envelope"></i>
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-5">
                            <div className="hero-visual">
                                <div className="hero-decoration decoration-one"></div>
                                <div className="hero-decoration decoration-two"></div>

                                <div className="developer-card">
                                    <div className="developer-card-top">
                                        <span></span>
                                        <span></span>
                                        <span></span>
                                    </div>

                                    <div className="developer-avatar">
                                        <img
                                            src="/profile.webp"
                                            alt="Kalkidan Motbainor"
                                            style={{
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'cover',
                                                borderRadius: 'inherit',
                                                display: 'block',
                                            }}
                                        />
                                    </div>

                                    <h3>KALKIDAN MOTBAINOR</h3>
                                    <p>Software Engineering Student</p>

                                    <div className="code-window">
                                        <p><span>const</span> developer = {'{'}</p>
                                        <p className="code-indent">
                                            passion: <span>'Technology'</span>,
                                        </p>
                                        <p className="code-indent">
                                            focus: <span>'Problem Solving'</span>,
                                        </p>
                                        <p className="code-indent">
                                            goal: <span>'Building Solutions'</span>
                                        </p>
                                        <p>{'}'};</p>
                                    </div>

                                    <div className="developer-card-footer">
                                        <i className="bi bi-lightning-charge-fill"></i>
                                        Always learning, always building.
                                    </div>
                                </div>

                                <div className="floating-icon floating-react">
                                    <i className="bi bi-code-slash"></i>
                                </div>

                                <div className="floating-icon floating-database">
                                    <i className="bi bi-database"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ABOUT SECTION */}

            <section id="about" className="section-padding about-section">
                <div className="container">
                    <div className="section-heading">
                        <span className="section-label">GET TO KNOW ME</span>
                        <h2>About <span className="gradient-text">Me</span></h2>
                        <p>A little introduction about my journey in technology.</p>
                    </div>

                    <div className="row align-items-center g-5">
                        <div className="col-lg-5">
                            <div className="about-visual">
                                <div className="about-icon">
                                    <i className="bi bi-person-workspace"></i>
                                </div>

                                <div className="about-caption">
                                    <i className="bi bi-stars"></i>
                                    Passion for Innovation
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-7">
                            <div className="about-content">
                                <h3>
                                    Turning ideas into
                                    <span className="gradient-text">
                                        {' '}software solutions.
                                    </span>
                                </h3>

                                <p>
                                    My name is KALKIDAN MOTBAINOR. I am a
                                    Software Engineering student interested
                                    in designing, developing, and maintaining
                                    software applications that solve real-world
                                    problems.
                                </p>

                                <p>
                                    My development journey involves learning
                                    frontend and backend technologies, database
                                    management, software architecture, and
                                    problem-solving techniques.
                                </p>

                                <p>
                                    I enjoy working on projects that challenge
                                    me to learn new technologies and improve my
                                    software engineering skills.
                                </p>

                                <div className="about-highlights">
                                    <div>
                                        <i className="bi bi-check-circle-fill"></i>
                                        Full-Stack Development
                                    </div>
                                    <div>
                                        <i className="bi bi-check-circle-fill"></i>
                                        Mobille App Development
                                    </div>
                                    <div>
                                        <i className="bi bi-check-circle-fill"></i>
                                        Database Design
                                    </div>
                                    <div>
                                        <i className="bi bi-check-circle-fill"></i>
                                        Problem Solving
                                    </div>
                                    <div>
                                        <i className="bi bi-check-circle-fill"></i>
                                        Continuous Learning
                                    </div>
                                </div>

                                <a href="#contact" className="btn btn-primary mt-4">
                                    Get In Touch
                                    <i className="bi bi-arrow-right ms-2"></i>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SKILLS SECTION */}

            <section id="skills" className="section-padding skills-section">
                <div className="container">
                    <div className="section-heading">
                        <span className="section-label">MY EXPERTISE</span>
                        <h2>Technical <span className="gradient-text">Skills</span></h2>
                        <p>Technologies and tools I work with and continue to learn.</p>
                    </div>

                    <div className="row g-4">
                        {skills.map((skill) => (
                            <div className="col-md-6 col-lg-3" key={skill.category}>
                                <div className="skill-card">
                                    <div className="skill-icon">
                                        <i className={`bi ${skill.icon}`}></i>
                                    </div>

                                    <h4>{skill.category}</h4>

                                    <div className="skill-tags">
                                        {skill.items.map((item) => (
                                            <span key={item}>{item}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* PROJECTS SECTION */}

            <section id="projects" className="section-padding projects-section">
                <div className="container">
                    <div className="section-heading">
                        <span className="section-label">MY WORK</span>
                        <h2>Featured <span className="gradient-text">Projects</span></h2>
                        <p>Selected software projects and development concepts.</p>
                    </div>

                    <div className="row g-4">
                        {projects.map((project) => (
                            <div className="col-md-6" key={project.name}>
                                <div className="project-card">
                                    <div className={`project-visual ${project.color}`}>
                                        <span className="project-number">
                                            {project.number}
                                        </span>

                                        <i className={`bi ${project.icon}`}></i>

                                        <span className="project-category">
                                            {project.category}
                                        </span>
                                    </div>

                                    <div className="project-content">
                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                            <h3>{project.name}</h3>

                                            <span className="project-status">
                                                {project.status}
                                            </span>
                                        </div>

                                        <p>{project.description}</p>

                                        <div className="project-technologies">
                                            {project.technologies.map((tech) => (
                                                <span key={tech}>{tech}</span>
                                            ))}
                                        </div>

                                        <a href="#contact" className="project-link">
                                            Project Details
                                            <i className="bi bi-arrow-up-right"></i>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* EDUCATION SECTION */}

            <section id="education" className="section-padding education-section">
                <div className="container">
                    <div className="section-heading">
                        <span className="section-label">MY BACKGROUND</span>
                        <h2>Education & <span className="gradient-text">Learning</span></h2>
                        <p>My academic journey and continuous professional development.</p>
                    </div>

                    <div className="education-card">
                        <div className="education-icon">
                            <i className="bi bi-mortarboard-fill"></i>
                        </div>

                        <div>
                            <span className="education-label">
                                ACADEMIC BACKGROUND
                            </span>

                            <h3>Software Engineering</h3>

                            <p>Debre Markos University</p>

                            <span className="education-note">
                                Software Engineering student at Debre Markos University.
                            </span>
                        </div>
                    </div>

                    <div className="row g-4 mt-3">
                        <div className="col-md-6">
                            <div className="learning-card">
                                <i className="bi bi-patch-check"></i>
                                <h4>Certifications</h4>

                                <p>
                                    View and manage your uploaded professional
                                    certificates in the Certificates section.
                                </p>

                                <a href="#certificates" className="btn btn-primary mt-2">
                                    View Certificates
                                    <i className="bi bi-arrow-right ms-2"></i>
                                </a>
                            </div>
                        </div>

                        <div className="col-md-6">
                            <div className="learning-card">
                                <i className="bi bi-trophy"></i>
                                <h4>Achievements</h4>

                                <p>
                                    Showcase your academic achievements,
                                    competitions, and milestones.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CERTIFICATES SECTION */}

            <section id="certificates" className="section-padding skills-section">
                <div className="container">
                    <div className="section-heading">
                        <span className="section-label">MY PROFESSIONAL GROWTH</span>

                        <h2>
                            My <span className="gradient-text">Certificates</span>
                        </h2>

                        <p>
                            A collection of my completed courses, training,
                            and professional certificates.
                        </p>
                    </div>

                    <div className="text-center mb-4">
                        <label
                            htmlFor="certificate-upload"
                            className="btn btn-primary btn-lg"
                            style={{ cursor: 'pointer' }}
                        >
                            <i className="bi bi-cloud-arrow-up me-2"></i>
                            {uploading ? 'Uploading...' : 'Upload Certificate'}
                        </label>

                        <input
                            id="certificate-upload"
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                            multiple
                            onChange={handleCertificateUpload}
                            disabled={uploading}
                            className="d-none"
                        />

                        <p className="text-muted mt-3">
                            Supported formats: PDF, JPG, and PNG.
                        </p>
                    </div>

                    {certificateError && (
                        <div className="alert alert-warning" role="alert">
                            {certificateError}
                        </div>
                    )}

                    {certificates.length === 0 ? (
                        <div className="learning-card text-center">
                            <i className="bi bi-award"></i>

                            <h4>No Certificates Uploaded Yet</h4>

                            <p>
                                Your certificates will appear here after you
                                upload them.
                            </p>
                        </div>
                    ) : (
                        <div className="row g-4">
                            {certificates.map((certificate) => (
                                <div className="col-md-6 col-lg-4" key={certificate.id}>
                                    <div className="learning-card h-100">
                                        <i
                                            className={`bi ${
                                                certificate.type === 'application/pdf'
                                                    ? 'bi-file-earmark-pdf'
                                                    : 'bi-file-earmark-image'
                                            }`}
                                        ></i>

                                        <h5 className="mt-3 text-break">
                                            {certificate.name}
                                        </h5>

                                        <p className="small text-muted">
                                            {formatFileSize(certificate.size)}
                                        </p>

                                        <div className="d-flex flex-wrap gap-2 justify-content-center">
                                            <button
                                                type="button"
                                                className="btn btn-primary btn-sm"
                                                onClick={() => openCertificate(certificate)}
                                            >
                                                <i className="bi bi-eye me-1"></i>
                                                View
                                            </button>

                                            <button
                                                type="button"
                                                className="btn btn-outline-danger btn-sm"
                                                onClick={() =>
                                                    handleCertificateDelete(certificate.id)
                                                }
                                            >
                                                <i className="bi bi-trash me-1"></i>
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* CONTACT SECTION */}

            <section id="contact" className="section-padding contact-section">
                <div className="container">
                    <div className="section-heading">
                        <span className="section-label">LET'S CONNECT</span>

                        <h2>
                            Have a Project in <span className="gradient-text">Mind?</span>
                        </h2>

                        <p>
                            Let's discuss ideas, opportunities, and collaborations.
                        </p>
                    </div>

                    <div className="row justify-content-center">
                        <div className="col-lg-8">
                            <div className="contact-card">
                                <div className="row g-4">
                                    <div className="col-md-5">
                                        <div className="contact-info">
                                            <h3>Let's Talk!</h3>

                                            <p>
                                                Have a question or an opportunity?
                                                Send me a message.
                                            </p>

                                            <div className="contact-detail">
                                                <i className="bi bi-envelope"></i>
                                                <span>Email information will be added here.</span>
                                            </div>

                                            <div className="contact-detail">
                                                <i className="bi bi-linkedin"></i>
                                                <span>LinkedIn profile will be added here.</span>
                                            </div>

                                            <div className="contact-detail">
                                                <i className="bi bi-github"></i>
                                                <span>GitHub profile will be added here.</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-md-7">
                                        <form onSubmit={handleContact}>
                                            <div className="mb-3">
                                                <label className="form-label">
                                                    Your Name
                                                </label>

                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="Enter your name"
                                                    required
                                                />
                                            </div>

                                            <div className="mb-3">
                                                <label className="form-label">
                                                    Email Address
                                                </label>

                                                <input
                                                    type="email"
                                                    className="form-control"
                                                    placeholder="Enter your email"
                                                    required
                                                />
                                            </div>

                                            <div className="mb-3">
                                                <label className="form-label">
                                                    Message
                                                </label>

                                                <textarea
                                                    className="form-control"
                                                    rows="4"
                                                    placeholder="Write your message..."
                                                    required
                                                ></textarea>
                                            </div>

                                            <button
                                                type="submit"
                                                className="btn btn-primary w-100"
                                            >
                                                Send Message
                                                <i className="bi bi-send ms-2"></i>
                                            </button>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FOOTER */}

            <footer className="portfolio-footer">
                <div className="container">
                    <div className="footer-content">
                        <a href="#home" className="portfolio-logo">
                            KALKIDAN<span>.</span>
                        </a>

                        <p>
                            Designed and developed with passion for technology.
                        </p>

                        <div className="footer-socials">
                            <a
                                href="https://github.com/"
                                target="_blank"
                                rel="noreferrer"
                            >
                                <i className="bi bi-github"></i>
                            </a>

                            <a
                                href="https://www.linkedin.com/"
                                target="_blank"
                                rel="noreferrer"
                            >
                                <i className="bi bi-linkedin"></i>
                            </a>

                            <a href="#contact">
                                <i className="bi bi-envelope"></i>
                            </a>
                        </div>
                    </div>

                    <div className="footer-bottom">
                        <p>
                            © {new Date().getFullYear()} KALKIDAN MOTBAINOR.
                            All rights reserved.
                        </p>
                    </div>
                </div>
            </footer>
        </>
    );
}

export default App;