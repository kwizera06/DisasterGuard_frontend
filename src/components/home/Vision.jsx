import { FiTarget, FiHeart, FiUsers, FiShield, FiCheckCircle } from 'react-icons/fi';
import './Vision.css';

const coreValues = [
    {
        icon: <FiTarget />,
        title: 'Rapid Response',
        description: 'Quick deployment and coordination during critical moments to minimize impact and save lives.'
    },
    {
        icon: <FiHeart />,
        title: 'Community First',
        description: 'Putting affected communities at the center of every decision and action we take.'
    },
    {
        icon: <FiUsers />,
        title: 'Collaboration',
        description: 'Connecting volunteers, coordinators, and victims for seamless disaster management.'
    },
    {
        icon: <FiShield />,
        title: 'Preparedness',
        description: 'Building resilient systems and communities ready to face any emergency situation.'
    }
];

function Vision() {
    return (
        <section className="vision section">
            <div className="container">
                {/* Section Header */}
                <div className="vision-header text-center">
                    <h2 className="section-title">
                        Our <span className="text-primary">Mission</span>
                    </h2>
                    <p className="section-subtitle">
                        Empowering communities to respond effectively to disasters through
                        technology, coordination, and compassion.
                    </p>
                </div>

                {/* Core Values Grid */}
                <div className="values-grid">
                    {coreValues.map((value, index) => (
                        <div
                            key={index}
                            className="value-card"
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            <div className="value-icon">
                                {value.icon}
                            </div>
                            <h3 className="value-title">{value.title}</h3>
                            <p className="value-description">{value.description}</p>
                        </div>
                    ))}
                </div>

                {/* Mission Statement */}
                <div className="mission-statement">
                    <div className="mission-content">
                        <h3>Building Resilient Communities Together</h3>
                        <p>
                            DisasterGuard is more than a platform—it's a movement towards safer,
                            more prepared communities. We leverage cutting-edge technology to connect
                            people, resources, and information when it matters most.
                        </p>
                        <p>
                            From floods and fires to earthquakes and beyond, we ensure that help
                            reaches those who need it fastest, resources are allocated efficiently,
                            and communities emerge stronger from every challenge.
                        </p>
                        <div className="mission-features">
                            <div className="feature-item">
                                <FiCheckCircle className="feature-icon" />
                                <span>Real-time incident tracking</span>
                            </div>
                            <div className="feature-item">
                                <FiCheckCircle className="feature-icon" />
                                <span>Resource management</span>
                            </div>
                            <div className="feature-item">
                                <FiCheckCircle className="feature-icon" />
                                <span>Volunteer coordination</span>
                            </div>
                            <div className="feature-item">
                                <FiCheckCircle className="feature-icon" />
                                <span>24/7 Emergency support</span>
                            </div>
                        </div>
                    </div>
                    <div className="mission-image">
                        <img
                            src="https://images.unsplash.com/photo-1593113646773-028c64a8f1b8?w=600"
                            alt="Team collaboration"
                        />
                        <div className="image-overlay"></div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Vision;
