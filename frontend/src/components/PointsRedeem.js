import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ArrowRightLeft, Loader2 } from 'lucide-react';
import { useRedeemPointsMutation } from '../hooks/useWasteQueries';
import { AnimatedNumber } from './MotionPrimitives';
import './PointsRedeem.css';

const PointsRedeem = ({ user, onRedeem }) => {
  const [pointsToRedeem, setPointsToRedeem] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const redeemMutation = useRedeemPointsMutation();

  const handleRedeem = async () => {
    const numPoints = Number(pointsToRedeem);
    if (!pointsToRedeem || numPoints <= 0) {
      setMessage('Please enter a valid number of points');
      setMessageType('error');
      return;
    }

    if (numPoints > (user?.points || 0)) {
      setMessage(`You only have ${user?.points || 0} points available`);
      setMessageType('error');
      return;
    }

    try {
      const data = await redeemMutation.mutateAsync(numPoints);
      if (data.success) {
        setMessage(data.message);
        setMessageType('success');
        setPointsToRedeem('');
        if (onRedeem) {
          onRedeem(data.walletBalance, data.points);
        }
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to redeem points');
      setMessageType('error');
    }
  };

  return (
    <motion.div
      className="points-redeem-card"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -3 }}
    >
      <div className="points-info">
        <div className="points-icon">
          <Star size={24} fill="currentColor" />
        </div>
        <div className="points-details">
          <h4>Eco Reward Points</h4>
          <p className="points-amount">
            <AnimatedNumber value={user?.points || 0} /> points
          </p>
          <p className="points-value">1 point = ₹1 instant wallet conversion</p>
        </div>
      </div>

      <div className="redeem-section">
        <input
          type="number"
          placeholder="Enter points to redeem"
          value={pointsToRedeem}
          onChange={(e) => setPointsToRedeem(e.target.value)}
          min="1"
          step="1"
        />
        <motion.button
          type="button"
          onClick={handleRedeem}
          disabled={redeemMutation.isPending}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
        >
          {redeemMutation.isPending ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Redeeming...</span>
            </>
          ) : (
            <>
              <ArrowRightLeft size={16} />
              <span>Redeem to Wallet</span>
            </>
          )}
        </motion.button>
      </div>

      <AnimatePresence>
        {message && (
          <motion.div
            className={`redeem-message ${messageType}`}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {message}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default PointsRedeem;
