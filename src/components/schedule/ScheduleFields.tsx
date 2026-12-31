import { ClockPicker } from '@/components/schedule/ClockPicker';
import { DatePicker } from '@/components/schedule/DatePicker';

type ScheduleFieldsProps = {
  date: string;
  time: string;
  onDate: (value: string) => void;
  onTime: (value: string) => void;
  dateTestID?: string;
  timeTestID?: string;
};

/** Date and clock controls used by tasks, lists and reminder reschedules. */
export function ScheduleFields({ date, time, onDate, onTime, dateTestID, timeTestID }: ScheduleFieldsProps) {
  return (
    <>
      <DatePicker value={date} onChange={onDate} testID={dateTestID} />
      <ClockPicker value={time} onChange={onTime} testID={timeTestID} />
    </>
  );
}
