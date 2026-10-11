
export class ApplicationDto {
  id?: string;

  offerId!: string;

  userId?: string;

  reviewProcess?:
    | 'INIT_REVIEW'
    | 'IN_REVIEW'
    | 'SHORTLISTED'
    | 'INTERVIEW'
    | 'HIRED'
    | 'REJECTED';

  applicationEmail!: string;

  applicationPhone!: string;

  applicationUrls!: string[];

  description!: string;

  fullName!: string;

  isInReview!: boolean;

  isInShortList!: boolean;

  isInInterview!: boolean;

  isRejected!: boolean;

  isHired!: boolean;

  companyId!: string;
}
