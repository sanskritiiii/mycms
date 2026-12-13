
import { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';

function Media() {
    const [media, setMedia] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState('');

    const API_URL = 'http://localhost:5000';

    // Get All Media
    const fetchMedia = async () => {
        try {
            const response = await axios.get(`${API_URL}/api/media`, {
                withCredentials: true
            });

            setMedia(response.data.media || []);
        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Failed to load media.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMedia();
    }, []);

    // Upload Media
    const handleUpload = async (e) => {
        e.preventDefault();

        if (!selectedFile) {
            setMessage('Please select an image first.');
            return;
        }

        const formData = new FormData();
        formData.append('image', selectedFile);

        try {
            setUploading(true);
            setMessage('');

            const response = await axios.post(
                `${API_URL}/api/media/upload`,
                formData,
                {
                    withCredentials: true
                }
            );

            setMessage(response.data.message);
            setSelectedFile(null);
            e.target.reset();

            fetchMedia();

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Image upload failed.'
            );
        } finally {
            setUploading(false);
        }
    };

    // Delete Media
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this image?'
        );

        if (!confirmDelete) return;

        try {
            const response = await axios.delete(
                `${API_URL}/api/media/${id}`,
                {
                    withCredentials: true
                }
            );

            setMessage(response.data.message);
            setMedia(prev => prev.filter(item => item.id !== id));

        } catch (error) {
            setMessage(
                error.response?.data?.message || 'Failed to delete image.'
            );
        }
    };

    return (
        <div style={styles.layout}>
            <Sidebar />

            <main style={styles.main}>
                <h1 style={styles.heading}>Media Library</h1>

                <p style={styles.subtitle}>
                    Upload and manage your images.
                </p>

                {message && (
                    <div style={styles.message}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleUpload} style={styles.uploadBox}>
                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/gif,image/webp"
                        onChange={(e) =>
                            setSelectedFile(e.target.files[0] || null)
                        }
                    />

                    <button
                        type="submit"
                        disabled={uploading}
                        style={styles.uploadButton}
                    >
                        {uploading ? 'Uploading...' : 'Upload Image'}
                    </button>
                </form>

                <h2 style={styles.sectionHeading}>
                    All Media ({media.length})
                </h2>

                {loading ? (
                    <p>Loading media...</p>
                ) : media.length === 0 ? (
                    <p>No images uploaded yet.</p>
                ) : (
                    <div style={styles.grid}>
                        {media.map(item => (
                            <div key={item.id} style={styles.card}>
                                <img
                                    src={`${API_URL}${item.file_path}`}
                                    alt={item.file_name}
                                    style={styles.image}
                                />

                                <div style={styles.cardContent}>
                                    <p style={styles.fileName}>
                                        {item.file_name}
                                    </p>

                                    <button
                                        onClick={() => handleDelete(item.id)}
                                        style={styles.deleteButton}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}

const styles = {
    layout: {
        display: 'flex',
        minHeight: '100vh',
        background: '#f5f7fb'
    },
    main: {
        flex: 1,
        padding: '35px',
        overflowX: 'hidden'
    },
    heading: {
        fontSize: '28px',
        marginBottom: '8px',
        color: '#222'
    },
    subtitle: {
        color: '#666',
        marginBottom: '25px'
    },
    message: {
        padding: '12px',
        background: '#e8f2ff',
        color: '#11499c',
        borderRadius: '6px',
        marginBottom: '20px'
    },
    uploadBox: {
        background: '#fff',
        padding: '25px',
        borderRadius: '10px',
        marginBottom: '30px',
        display: 'flex',
        alignItems: 'center',
        gap: '15px',
        flexWrap: 'wrap'
    },
    uploadButton: {
        background: '#11499c',
        color: '#fff',
        border: 'none',
        padding: '11px 20px',
        borderRadius: '6px',
        cursor: 'pointer'
    },
    sectionHeading: {
        fontSize: '21px',
        marginBottom: '20px',
        color: '#222'
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: '20px'
    },
    card: {
        background: '#fff',
        borderRadius: '10px',
        overflow: 'hidden',
        border: '1px solid #e5e7eb'
    },
    image: {
        width: '100%',
        height: '180px',
        objectFit: 'cover',
        display: 'block'
    },
    cardContent: {
        padding: '12px'
    },
    fileName: {
        fontSize: '13px',
        color: '#444',
        overflowWrap: 'anywhere',
        marginBottom: '10px'
    },
    deleteButton: {
        background: '#dc3545',
        color: '#fff',
        border: 'none',
        padding: '8px 14px',
        borderRadius: '5px',
        cursor: 'pointer'
    }
};

export default Media;
