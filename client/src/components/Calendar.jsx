import { useState } from 'react';
import './Calendar.css';

const DAYS_TR = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const MONTHS_TR = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
];

const toKey = (d) => d.toISOString().split('T')[0];

export default function Calendar({ markedDays = {}, onSelect, selectedDate }) {
  const [viewDate, setViewDate] = useState(() => {
    const d = selectedDate ? new Date(selectedDate) : new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = lastDay.getDate();

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(new Date(year, month, d));
  }

  return (
    <div className="calendar">
      <div className="calendar-header">
        <button type="button" className="cal-nav" onClick={prevMonth}>‹</button>
        <span className="cal-title">{MONTHS_TR[month]} {year}</span>
        <button type="button" className="cal-nav" onClick={nextMonth}>›</button>
      </div>
      <div className="calendar-grid">
        {DAYS_TR.map(d => (
          <div key={d} className="cal-day-name">{d}</div>
        ))}
        {cells.map((date, i) => {
          if (!date) return <div key={`e-${i}`} className="cal-cell empty" />;
          const key = toKey(date);
          const status = markedDays[key];
          const isSelected = selectedDate && toKey(new Date(selectedDate)) === key;
          const isToday = toKey(new Date()) === key;

          return (
            <button
              key={key}
              type="button"
              className={`cal-cell ${status || ''} ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
              onClick={() => onSelect?.(key)}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
      <div className="calendar-legend">
        <span><i className="dot worked" /> Çalışıldı</span>
        <span><i className="dot missed" /> Kaçırıldı</span>
        <span><i className="dot holiday" /> Tatil</span>
      </div>
    </div>
  );
}
