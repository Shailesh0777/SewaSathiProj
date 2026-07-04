import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/useAuth';
import { useApplications } from '../../../context/useApplications';
import './ProfessionalApplicationForm.css';

const compressImage = (file: File, mW=800, mH=800, q=0.7): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = ev => {
      const img = new Image(); img.src = ev.target?.result as string;
      img.onload = () => {
        let w=img.width, h=img.height;
        if (w>h) { if(w>mW){h=Math.round(h*mW/w);w=mW;} } else { if(h>mH){w=Math.round(w*mH/h);h=mH;} }
        const c=document.createElement('canvas'); c.width=w; c.height=h;
        const ctx=c.getContext('2d');
        if(ctx){ctx.drawImage(img,0,0,w,h);resolve(c.toDataURL('image/jpeg',q));}
        else reject(new Error('Canvas unavailable'));
      };
      img.onerror=()=>reject(new Error('Image load failed'));
    };
    reader.onerror=e=>reject(e);
  });

const SERVICE_TYPES = ['Electrician','Plumber','Laptop Repair','AC Repair','Washing Machine Repair','Electronics','Cleaning'];

const ProfessionalApplicationForm: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addApplication } = useApplications();

  const [formData, setFormData] = useState({
    fullName:         user?.name ?? '',
    phone:            user?.phone ?? '',
    email:            user?.email ?? '',
    serviceType:      [] as string[],
    experience:       '',
    address:          user?.address ?? '',
    panCardImage:     null as File|null,
    citizenshipImage1:null as File|null,
    citizenshipImage2:null as File|null,
  });
  const [submitted, setSubmitted] = useState(false);
  const [error,     setError]     = useState('');
  const [loading,   setLoading]   = useState(false);

  const change = (e: React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>) => {
    const {name,value}=e.target; setFormData(p=>({...p,[name]:value})); setError('');
  };
  const toggleService = (s: string) => setFormData(p=>({
    ...p, serviceType: p.serviceType.includes(s) ? p.serviceType.filter(x=>x!==s) : [...p.serviceType,s],
  }));
  const setFile = (field: 'panCardImage'|'citizenshipImage1'|'citizenshipImage2') =>
    (e: React.ChangeEvent<HTMLInputElement>) => { const f=e.target.files?.[0]??null; setFormData(p=>({...p,[field]:f})); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    if (!user?.id) { setError('Please log in again.'); setLoading(false); return; }
    if (!formData.fullName.trim()) { setError('Full Name required'); setLoading(false); return; }
    if (!formData.phone.trim()) { setError('Phone required'); setLoading(false); return; }
    if (!formData.email.trim()) { setError('Email required'); setLoading(false); return; }
    if (formData.serviceType.length===0) { setError('Select at least one service type'); setLoading(false); return; }
    if (!formData.experience.trim()) { setError('Experience required'); setLoading(false); return; }
    if (!formData.address.trim()) { setError('Address required'); setLoading(false); return; }
    if (!formData.panCardImage) { setError('PAN Card image required'); setLoading(false); return; }
    if (!formData.citizenshipImage1) { setError('Citizenship (Front) required'); setLoading(false); return; }
    if (!formData.citizenshipImage2) { setError('Citizenship (Back) required'); setLoading(false); return; }

    Promise.all([
      compressImage(formData.panCardImage),
      compressImage(formData.citizenshipImage1),
      compressImage(formData.citizenshipImage2),
    ]).then(([pan,cit1,cit2]) =>
      addApplication({
        fullName:         formData.fullName,
        email:            formData.email,
        phone:            formData.phone,
        serviceType:      formData.serviceType,
        experience:       formData.experience,
        address:          formData.address,
        userId:           user.id,
        panCardImage:     pan,
        citizenshipImage1:cit1,
        citizenshipImage2:cit2,
      })
    ).then(() => {
      setSubmitted(true); setLoading(false);
      setTimeout(() => navigate('/'), 3000);
    }).catch(err => {
      setError(err instanceof Error ? err.message : 'Submission failed.');
      setLoading(false);
    });
  };

  if (submitted) return (
    <div className="professional-form-container">
      <div className="success-message">
        <div className="success-icon">✓</div>
        <h2>Application Submitted!</h2>
        <p>Our team will review and contact you shortly.</p>
        <button className="btn-return-home" onClick={() => navigate('/')}>Return to Home</button>
      </div>
    </div>
  );

  return (
    <div className="professional-form-container">
      <div className="form-wrapper">
        <div className="form-header"><h1>Apply to Become a Professional</h1><p>Join Sewa Sathi</p></div>
        <form onSubmit={handleSubmit} className="professional-form">
          {error && <div className="form-error">⚠️ {error}</div>}

          <div className="form-row">
            <div className="form-group"><label>Full Name *</label>
              <input name="fullName" value={formData.fullName} onChange={change} className="form-input" /></div>
            <div className="form-group"><label>Phone *</label>
              <input name="phone" value={formData.phone} onChange={change} className="form-input" /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Email *</label>
              <input name="email" type="email" value={formData.email} onChange={change} className="form-input" /></div>
          </div>

          <div className="form-group full-width">
            <label>Service Types * (select one or more)</label>
            <div className="service-type-checkboxes">
              {SERVICE_TYPES.map(t => (
                <div key={t} className="checkbox-item">
                  <input type="checkbox" id={t} checked={formData.serviceType.includes(t)} onChange={() => toggleService(t)} className="checkbox-input" />
                  <label htmlFor={t} className="checkbox-label">{t}</label>
                </div>
              ))}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group"><label>Experience (Years) *</label>
              <input name="experience" type="number" min="0" value={formData.experience} onChange={change} className="form-input" /></div>
            <div className="form-group"><label>Address *</label>
              <input name="address" value={formData.address} onChange={change} className="form-input" /></div>
          </div>

          <div className="form-group full-width">
            <label>Upload Documents *</label>
            <div className="documents-container">
              {([['panCardImage','PAN Card','🏦'],['citizenshipImage1','Citizenship (Front)','📄'],['citizenshipImage2','Citizenship (Back)','📄']] as const).map(([field,label,icon]) => (
                <div key={field} className="form-group">
                  <label className="document-label">{label} *</label>
                  <div className="file-upload-wrapper">
                    {formData[field] && (
                      <button type="button" className="delete-image-btn" onClick={() => setFormData(p=>({...p,[field]:null}))}>✕</button>
                    )}
                    <input type="file" id={field} accept="image/*" onChange={setFile(field)} className="file-input" />
                    <label htmlFor={field} className="file-upload-label">
                      <span className="upload-icon">{icon}</span>
                      <span className="upload-text">{formData[field] ? (formData[field] as File).name : `Upload ${label}`}</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button type="submit" className="submit-button" disabled={loading}>
            {loading ? 'Submitting…' : 'Submit Application'}
          </button>
          <p className="form-note">✓ By submitting you agree to our Terms of Service and Privacy Policy</p>
        </form>
      </div>
    </div>
  );
};

export default ProfessionalApplicationForm;
