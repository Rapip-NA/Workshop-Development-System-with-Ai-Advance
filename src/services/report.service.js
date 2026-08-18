const reportRepository = require('../repositories/report.repository');

class ReportService {
  async getSummary() {
    return reportRepository.getSummary();
  }

  async getIncomeReport(query) {
    return reportRepository.getIncomeReport(query);
  }

  async getExpenseReport(query) {
    return reportRepository.getExpenseReport(query);
  }

  async getArrearsList(query) {
    return reportRepository.getArrearsList(query);
  }
}

module.exports = new ReportService();
