export interface WorkbookCandidate {
  name: string;
  size: number;
}

export interface WorkbookCheck {
  accepted: boolean;
  message: string;
}

export function checkWorkbook(candidate: WorkbookCandidate, maxUploadMb: number): WorkbookCheck {
  if (!candidate.name.toLowerCase().endsWith(".xlsx")) {
    return {
      accepted: false,
      message: "Convert this file to an Excel .xlsx workbook before importing.",
    };
  }

  if (candidate.size > maxUploadMb * 1024 * 1024) {
    return {
      accepted: false,
      message: `Workbook exceeds the ${maxUploadMb} MB upload limit.`,
    };
  }

  return {
    accepted: true,
    message: "Ready for Sprint 1 validation and atomic import.",
  };
}