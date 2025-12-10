import React, { useState, useEffect } from 'react';

const formStyle = { display: 'flex', flexDirection: 'column' };
const inputStyle = { marginBottom: '10px', padding: '8px', fontSize: '16px' };

const LanguageForm = ({ onSubmit, onClose, initialData = null }) => {
  const [formData, setFormData] = useState({ id: '', name: '', description: '', image: '' });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({ id: '', name: '', description: '', image: '' });
    }
  }, [initialData]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleSubmit = (e) => { e.preventDefault(); onSubmit(formData); };

  return (
    <form onSubmit={handleSubmit} style={formStyle}>
      <h3>{initialData ? 'Edit Language' : 'Add New Language'}</h3>
      <input name="id" value={formData.id} onChange={handleChange} placeholder="ID (e.g., 'golang')" required style={inputStyle} disabled={!!initialData} />
      <input name="name" value={formData.name} onChange={handleChange} placeholder="Name (e.g., 'Go')" required style={inputStyle} />
      <input name="description" value={formData.description} onChange={handleChange} placeholder="Description" required style={inputStyle} />
      <input name="image" value={formData.image} onChange={handleChange} placeholder="Image URL" required style={inputStyle} />
      <button type="submit" style={{ padding: '10px', backgroundColor: '#007bff', color: 'white' }}>Save Language</button>
    </form>
  );
};
export default LanguageForm;