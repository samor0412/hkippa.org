export interface Submission {
    formId: string
    competitionName: string
    competitorNumber: string
    participantNameEn: string
    participantNameZh: string
    birthDate: string,
    competitionClass: string,
    date: string,
    reportTime?: string,
    competitionTime?: string,
}

export interface CompetitionResult {
    formId: string
    competitorNumber: string
    participantNameEn: string
    participantNameZh: string
    birthDate: string,
    className: string
    mailAddress: string
    classCode: string
    award: string,
    mark: string,
    comment: string,
    certificateLink: string,
    markSheetLink: string,
}