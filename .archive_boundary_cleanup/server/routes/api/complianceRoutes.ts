/**
 * complianceRoutes.ts
 * API routes for compliance operations
 * Handles CDD, EDD, approval workflows, document verification, and goAML registration
 */

import express from 'express';
import policyAndGoamlRoutes from './compliance/policyAndGoamlRoutes';
import cddRoutes from './compliance/cddRoutes';
import documentRoutes from './compliance/documentRoutes';
import workflowRoutes from './compliance/workflowRoutes';

const router = express.Router();

router.use(policyAndGoamlRoutes);
router.use(cddRoutes);
router.use(documentRoutes);
router.use(workflowRoutes);

export default router;
