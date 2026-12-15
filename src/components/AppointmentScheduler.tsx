import React, { useState } from 'react';

interface AppointmentSchedulerProps {
  propertyId: string | number;
  agentId: string | number;
}

export default function AppointmentScheduler({ propertyId, agentId }: AppointmentSchedulerProps) {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [existingAppointment, setExistingAppointment] = useState<{ id: string } | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleSchedule = async () => {
    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId,
          agentId,
          dateTime: selectedDate,
          isRescheduling,
          existingAppointmentId: existingAppointment?.id,
        }),
      });

      if (response.ok) {
        setStatusMsg(
          isRescheduling
            ? 'Appointment rescheduled successfully!'
            : 'Appointment scheduled successfully!'
        );
        setSelectedDate(null);
        setIsRescheduling(false);
      }
    } catch (error) {
      setStatusMsg('Failed to schedule appointment');
    }
  };

  return (
    <div className="appointment-scheduler">
      <h3>{isRescheduling ? 'Reschedule Viewing' : 'Schedule Viewing'}</h3>
      <input
        type="datetime-local"
        value={selectedDate ? selectedDate.toISOString().slice(0, 16) : ''}
        onChange={e => setSelectedDate(e.target.value ? new Date(e.target.value) : null)}
        min={new Date().toISOString().slice(0, 16)}
        aria-label="Select date and time"
        className="date-picker"
      />
      <button onClick={handleSchedule} disabled={!selectedDate}>
        {isRescheduling ? 'Reschedule Appointment' : 'Schedule Appointment'}
      </button>
    </div>
  );
}
