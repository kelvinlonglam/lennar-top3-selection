import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { validateScheduleLink, submitScheduleResponses, getScheduleLinkByToken } from '../scheduling';
import { addDays, format, startOfDay, addHours } from 'date-fns';

export function Schedule() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { scheduleLinks, updateScheduleLinkStatus, getCandidates, getRequisition } = useApp();

  const [link, setLink] = useState<any>(null);
  const [candidate, setCandidate] = useState<any>(null);
  const [requisition, setRequisition] = useState<any>(null);
  const [validation, setValidation] = useState<{ valid: boolean; message: string } | null>(null);
  const [selectedSlots, setSelectedSlots] = useState<any[]>([]);
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (token) {
      const scheduleLink = getScheduleLinkByToken(scheduleLinks, token);
      if (scheduleLink) {
        setLink(scheduleLink);
        const val = validateScheduleLink(scheduleLink);
        setValidation(val);

        // Get candidate and requisition info
        const req = getRequisition(scheduleLink.reqId);
        if (req) {
          setRequisition(req);
          const candidates = getCandidates(scheduleLink.reqId);
          const cand = candidates.find(c => c.candId === scheduleLink.candId);
          setCandidate(cand);
        }
      } else {
        setValidation({ valid: false, message: 'Invalid scheduling link' });
      }
    }
  }, [token, scheduleLinks]);

  const generateTimeSlots = () => {
    const slots = [];
    const now = new Date();

    for (let i = 1; i <= 3; i++) {
      let date = addDays(now, i);
      // Skip weekends
      while (date.getDay() === 0 || date.getDay() === 6) {
        date = addDays(date, 1);
      }

      // Morning slots
      slots.push({
        id: `slot_${i}_morning`,
        date: format(date, 'EEEE, MMMM d'),
        time: '9:00 AM - 10:00 AM',
        startISO: format(addHours(startOfDay(date), 9), "yyyy-MM-dd'T'HH:mm:ss"),
        endISO: format(addHours(startOfDay(date), 10), "yyyy-MM-dd'T'HH:mm:ss")
      });

      // Midday slots
      slots.push({
        id: `slot_${i}_midday`,
        date: format(date, 'EEEE, MMMM d'),
        time: '11:00 AM - 12:00 PM',
        startISO: format(addHours(startOfDay(date), 11), "yyyy-MM-dd'T'HH:mm:ss"),
        endISO: format(addHours(startOfDay(date), 12), "yyyy-MM-dd'T'HH:mm:ss")
      });

      // Afternoon slots
      slots.push({
        id: `slot_${i}_afternoon`,
        date: format(date, 'EEEE, MMMM d'),
        time: '2:00 PM - 3:00 PM',
        startISO: format(addHours(startOfDay(date), 14), "yyyy-MM-dd'T'HH:mm:ss"),
        endISO: format(addHours(startOfDay(date), 15), "yyyy-MM-dd'T'HH:mm:ss")
      });

      // Late afternoon slots
      slots.push({
        id: `slot_${i}_late`,
        date: format(date, 'EEEE, MMMM d'),
        time: '4:00 PM - 5:00 PM',
        startISO: format(addHours(startOfDay(date), 16), "yyyy-MM-dd'T'HH:mm:ss"),
        endISO: format(addHours(startOfDay(date), 17), "yyyy-MM-dd'T'HH:mm:ss")
      });
    }

    return slots;
  };

  const timeSlots = generateTimeSlots();

  const handleSlotToggle = (slot: any) => {
    if (selectedSlots.find(s => s.id === slot.id)) {
      setSelectedSlots(selectedSlots.filter(s => s.id !== slot.id));
    } else {
      if (selectedSlots.length < 3) {
        setSelectedSlots([...selectedSlots, slot]);
      } else {
        alert('Please select up to 3 time slots');
      }
    }
  };

  const handleSubmit = () => {
    if (selectedSlots.length < 2) {
      alert('Please select at least 2 time slots');
      return;
    }

    if (!link) return;

    const responses = selectedSlots.map(slot => ({
      startISO: slot.startISO,
      endISO: slot.endISO,
      note: note.trim() || undefined
    }));

    try {
      const updatedLink = submitScheduleResponses(link, responses);
      updateScheduleLinkStatus(updatedLink);
      setSubmitted(true);
    } catch (error: any) {
      alert(error.message);
    }
  };

  if (!validation) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!validation.valid) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8 text-center">
          <svg className="w-16 h-16 mx-auto mb-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Link Not Available</h2>
          <p className="text-gray-600">{validation.message}</p>
        </div>
      </div>
    );
  }

  if (submitted || link?.status === 'SUBMITTED') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8 text-center">
          <svg className="w-16 h-16 mx-auto mb-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h2>
          <p className="text-gray-600">
            Your interview preferences have been submitted successfully.
            The hiring team will contact you soon to confirm the interview schedule.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto py-12 px-4">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-blue-600 text-white p-6">
            <h1 className="text-2xl font-bold">Schedule Your Interview</h1>
            <p className="mt-2">
              {requisition?.title} • {requisition?.city}, {requisition?.state}
            </p>
          </div>

          {/* Candidate Info */}
          <div className="p-6 border-b">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Candidate</p>
                <p className="font-semibold text-gray-900">{candidate?.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Interview Duration</p>
                <p className="font-semibold text-gray-900">{link?.durationMin} minutes</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Hiring Manager</p>
                <p className="font-semibold text-gray-900">{link?.hmName}</p>
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div className="p-6 bg-blue-50">
            <h2 className="font-semibold text-gray-900 mb-2">Instructions</h2>
            <p className="text-sm text-gray-700">
              Please select 2-3 time slots that work best for you within the next 3 business days.
              We will confirm one of your selected times for the interview.
            </p>
          </div>

          {/* Time Slots */}
          <div className="p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Available Time Slots</h2>
            <div className="space-y-4">
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => {
                const daySlots = timeSlots.filter(s => s.date.includes(day));
                if (daySlots.length === 0) return null;

                return (
                  <div key={day}>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">{daySlots[0]?.date}</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {daySlots.map(slot => (
                        <label
                          key={slot.id}
                          className={`
                            flex items-center justify-center p-3 border rounded-lg cursor-pointer transition-colors
                            ${selectedSlots.find(s => s.id === slot.id)
                              ? 'border-blue-500 bg-blue-50 text-blue-700'
                              : 'border-gray-300 hover:bg-gray-50'
                            }
                          `}
                        >
                          <input
                            type="checkbox"
                            checked={!!selectedSlots.find(s => s.id === slot.id)}
                            onChange={() => handleSlotToggle(slot)}
                            className="sr-only"
                          />
                          <span className="text-sm font-medium">{slot.time}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6">
              <p className="text-sm text-gray-600 mb-2">
                Selected: {selectedSlots.length} of 3 maximum slots
              </p>
            </div>
          </div>

          {/* Additional Notes */}
          <div className="p-6 border-t">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes (Optional)
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Any scheduling preferences or constraints..."
            />
          </div>

          {/* Submit */}
          <div className="p-6 bg-gray-50">
            <button
              onClick={handleSubmit}
              disabled={selectedSlots.length < 2}
              className={`
                w-full py-3 rounded-lg font-medium transition-colors
                ${selectedSlots.length >= 2
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }
              `}
            >
              Submit Preferences
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}