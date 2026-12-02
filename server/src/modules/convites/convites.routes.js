const router = require('express').Router();
const { handle } = require('../../utils/errors');
const { authenticate } = require('../../middleware/auth');
const service = require('./convites.service');

router.use(authenticate('aluno'));
router.get('/:token', handle((req, res) => res.json(service.consultar(req.params.token, req.user))));
router.post('/:token/aceitar', handle((req, res) => res.json(service.aceitar(req.params.token, req.user))));

module.exports = router;