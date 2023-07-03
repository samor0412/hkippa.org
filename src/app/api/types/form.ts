export interface Submission {
    formId: string
    eventName: string
    participantName: string
    gender: 'M' | 'F'
    birthDate: string,
    instructorName: string
    competitionName: string,
    time?: { datetime: string },
}