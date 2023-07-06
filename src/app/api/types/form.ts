export interface Submission {
    formId: string
    eventName: string
    participantName: string
    gender: 'M' | 'F'
    birthDate: string,
    instructorName: string
    competitionName: string,
    date?: { datetime: string },
    reportTime?: string,
    startTime?: string,
    endTime?: string,
    venue?: string,
}