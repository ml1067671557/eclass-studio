-- V18: send seeded iteration-B content to editorial review
UPDATE questions
SET review_status = 'PENDING', updated_at = now()
WHERE source LIKE 'ITERB-KP%'
  AND review_status = 'APPROVED';
