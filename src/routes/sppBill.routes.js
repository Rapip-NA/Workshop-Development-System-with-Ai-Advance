const express = require('express');
const router = express.Router();
const sppBillController = require('../controllers/sppBill.controller');
const { validate } = require('../middlewares/validate.middleware');
const {
  createSppBill,
  generateMonthlyBills,
  updateSppBill,
  getSppBills
} = require('../validations/sppBill.validation');
const { authenticateToken, requireRole } = require('../middlewares/auth.middleware');

router.use(authenticateToken);

router.get('/', validate(getSppBills), sppBillController.getAll);
router.get('/:id', sppBillController.getById);
router.post('/', validate(createSppBill), sppBillController.create);
router.post('/generate-monthly', validate(generateMonthlyBills), sppBillController.generateMonthly);
router.put('/:id', validate(updateSppBill), sppBillController.update);
router.delete('/:id', requireRole('admin'), sppBillController.delete);

module.exports = router;
