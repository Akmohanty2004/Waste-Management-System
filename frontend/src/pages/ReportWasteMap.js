import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Camera, MapPin, Coins, FileText, ArrowRight, X, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { GoogleMapsProvider, useGoogleMaps } from '../contexts/GoogleMapsContext';
import { useCreateReportMutation } from '../hooks/useWasteQueries';
import LocationSearch from '../components/LocationSearch';
import Map from '../components/Map';
import { AnimatedPage, MotionCard } from '../components/MotionPrimitives';
import { SkeletonLine } from '../components/Skeletons';
import './ReportWaste.css';

const ReportWasteForm = () => {
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [location, setLocation] = useState(null);
  const [wasteType, setWasteType] = useState('mixed');
  const [severity, setSeverity] = useState('medium');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [message, setMessage] = useState('');
  const { user, setUser, refreshUserData } = useAuth();
  const { hasValidKey } = useGoogleMaps() || {};
  const createReportMutation = useCreateReportMutation();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setMessage('Image size should be less than 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLocationSelect = (locationData) => {
    setLocation(locationData);
    setMessage('Location selected successfully!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleMapLocationClick = async (mapLocation) => {
    const apiKey = (process.env.REACT_APP_GOOGLE_MAPS_API_KEY || '').trim();
    if (hasValidKey && apiKey && apiKey !== 'YOUR_API_KEY_HERE') {
      try {
        const res = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?latlng=${mapLocation.lat},${mapLocation.lng}&key=${apiKey}`
        );
        const data = await res.json();
        const address =
          data.results?.[0]?.formatted_address ||
          `${mapLocation.lat.toFixed(6)}, ${mapLocation.lng.toFixed(6)}`;
        setLocation({ ...mapLocation, address });
        setMessage('Location selected from map!');
        setTimeout(() => setMessage(''), 3000);
        return;
      } catch (error) {
        console.error('Error getting address:', error);
      }
    }

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${mapLocation.lat}&lon=${mapLocation.lng}`
      );
      const data = await res.json();
      const address =
        data?.display_name || `${mapLocation.lat.toFixed(6)}, ${mapLocation.lng.toFixed(6)}`;
      setLocation({ ...mapLocation, address });
    } catch {
      setLocation({
        ...mapLocation,
        address: `${mapLocation.lat.toFixed(6)}, ${mapLocation.lng.toFixed(6)}`,
      });
    }
    setMessage('Location selected!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!location) {
      setMessage('Please select a location on the map or search for a location');
      return;
    }

    if (!imagePreview) {
      setMessage('Please take a photo of the waste area');
      return;
    }

    if (!description.trim()) {
      setMessage('Please provide a description');
      return;
    }

    const numAmount = Number(paymentAmount);
    if (!paymentAmount || numAmount < 10 || numAmount > 10000) {
      setMessage('Please set a payment amount between ₹10 and ₹10,000');
      return;
    }

    if (numAmount > (user?.walletBalance || 0)) {
      setMessage(
        `Insufficient balance! Your wallet balance is ₹${user?.walletBalance || 0}. Please add funds first.`
      );
      return;
    }

    try {
      const reportData = {
        imageUrl: imagePreview,
        location: {
          lat: location.lat,
          lng: location.lng,
          address: location.address,
        },
        description: description.trim(),
        wasteType,
        severity,
        paymentAmount: numAmount,
      };

      const data = await createReportMutation.mutateAsync(reportData);

      if (data.success) {
        setMessage(`✅ Report submitted! ₹${numAmount} has been held from your wallet.`);
        const updatedUser = {
          ...user,
          walletBalance: data.walletBalance,
          totalReports: (user?.totalReports || 0) + 1,
        };
        sessionStorage.setItem('user', JSON.stringify(updatedUser));
        if (setUser) setUser(updatedUser);
        await refreshUserData();

        setTimeout(() => {
          navigate('/reports');
        }, 1200);
      }
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || 'Failed to submit report'));
    }
  };

  return (
    <AnimatedPage className="report-page-wrap">
      <MotionCard className="report-container" hoverLift={0}>
        <div className="report-hero-top">
          <div>
            <h2>Report Waste Area</h2>
            <p className="report-subtitle">
              Set an escrow reward amount and pinpoint the waste location
            </p>
          </div>
          <div className="wallet-info">
            💰 Wallet Balance: <strong>₹{user?.walletBalance || 0}</strong>
          </div>
        </div>

        {message && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className={`message ${
              message.includes('✅') || message.includes('selected') ? 'success' : 'error'
            }`}
          >
            {message}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="report-form">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Left Details Column */}
            <div className="xl:col-span-5 flex flex-col gap-4">
              <div className="form-section">
                <label>
                  <Camera size={15} /> Waste Area Photo
                </label>
                <div className="image-upload-area">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                  />
                  {!imagePreview ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current.click()}
                      className="upload-btn"
                    >
                      📷 Click to upload waste photo
                    </button>
                  ) : (
                    <div className="image-preview-container">
                      <img src={imagePreview} alt="Preview" className="image-preview" />
                      <button
                        type="button"
                        onClick={() => setImagePreview('')}
                        className="remove-image"
                        aria-label="Remove image"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="form-section">
                <label>
                  <Coins size={15} /> Reward Amount (₹)
                </label>
                <div className="flex flex-wrap gap-1.5 mb-1">
                  {[50, 100, 250, 500, 1000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setPaymentAmount(String(preset))}
                      className={`rounded-full px-3 py-1 text-xs font-extrabold border transition ${
                        Number(paymentAmount) === preset
                          ? 'bg-emerald-500 text-emerald-950 border-emerald-200 shadow-sm'
                          : 'bg-[#05140e]/85 text-emerald-200 border-emerald-300/25 hover:border-emerald-300/55'
                      }`}
                    >
                      ₹{preset}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="Enter amount (₹10 - ₹10,000)"
                  min="10"
                  max="10000"
                  step="10"
                  required
                />
                {Number(paymentAmount) >= 10 && (
                  <div className="mt-1 grid grid-cols-3 gap-2 rounded-2xl border border-emerald-300/20 bg-[#05140e]/85 p-2.5 text-center shadow-inner">
                    <div>
                      <span className="block text-[10px] font-bold uppercase text-emerald-300/75">Cleaner 90%</span>
                      <strong className="text-xs font-extrabold text-emerald-300">
                        ₹{Math.round(Number(paymentAmount) * 0.9)}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold uppercase text-amber-300/75">Platform 8%</span>
                      <strong className="text-xs font-extrabold text-amber-300">
                        ₹{Math.round(Number(paymentAmount) * 0.08)}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold uppercase text-teal-300/75">Eco Pts (Each)</span>
                      <strong className="text-xs font-extrabold text-teal-300">
                        +{Math.floor(Number(paymentAmount) * 0.01)} pt
                      </strong>
                    </div>
                  </div>
                )}
                <small>
                  Held in escrow and distributed automatically upon Before/After verification.
                </small>
              </div>

              <div className="form-row">
                <div className="form-section">
                  <label>🗑️ Waste Type</label>
                  <select value={wasteType} onChange={(e) => setWasteType(e.target.value)}>
                    <option value="plastic">Plastic Waste</option>
                    <option value="organic">Organic Waste</option>
                    <option value="electronic">Electronic Waste</option>
                    <option value="hazardous">Hazardous Waste</option>
                    <option value="mixed">Mixed Waste</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="form-section">
                  <label>⚠️ Severity Level</label>
                  <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
                    <option value="low">Low - Small amount</option>
                    <option value="medium">Medium - Moderate amount</option>
                    <option value="high">High - Large amount</option>
                    <option value="critical">Critical - Emergency</option>
                  </select>
                </div>
              </div>

              <div className="form-section">
                <label>
                  <FileText size={15} /> Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the waste area (size, type, exact landmark, etc.)"
                  rows="4"
                  maxLength="500"
                  required
                />
                <div className="char-count">{description.length}/500</div>
              </div>

              <motion.button
                type="submit"
                disabled={createReportMutation.isPending}
                className="submit-btn w-full"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.985 }}
              >
                {createReportMutation.isPending ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    <span>Submitting Waste Report...</span>
                  </>
                ) : (
                  <>
                    <span>Report Waste (₹{paymentAmount || 0} Reward)</span>
                    <ArrowRight size={17} />
                  </>
                )}
              </motion.button>

              {createReportMutation.isPending && (
                <div className="rounded-2xl border border-emerald-400/30 bg-[#05140e]/90 p-3 space-y-2">
                  <p className="text-[11px] font-extrabold text-emerald-300">
                    Uploading photo &amp; alerting nearby cleaners...
                  </p>
                  <SkeletonLine className="h-5 rounded-xl" />
                </div>
              )}
            </div>

            {/* Right Interactive Location & Live GPS Map Column */}
            <div className="xl:col-span-7 flex flex-col gap-4">
              <div className="form-section">
                <label>
                  <MapPin size={15} /> Search Location
                </label>
                <LocationSearch
                  onLocationSelect={handleLocationSelect}
                  placeholder="Search for a location or enter Lat, Lng..."
                />
              </div>

              <div className="form-section">
                <label>🗺️ Interactive Map, Coordinates &amp; Live Tracking</label>
                <div className="map-wrapper">
                  <Map
                    reports={[]}
                    onLocationClick={handleMapLocationClick}
                    selectedLocation={location}
                    selectedReport={null}
                  />
                </div>
                {location && (
                  <div className="location-confirmation">
                    ✅ Location selected: {location.address}
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>
      </MotionCard>
    </AnimatedPage>
  );
};

const ReportWaste = () => (
  <GoogleMapsProvider>
    <ReportWasteForm />
  </GoogleMapsProvider>
);

export default ReportWaste;
