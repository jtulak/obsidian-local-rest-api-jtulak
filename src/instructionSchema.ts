import { z } from "zod";
import {
  InstructionInputObjectSchema,
  InstructionInputSchema,
} from "markdown-patch-2";

/**
 * The plugin-extended patch-instruction schema: the engine's published schema
 * plus `allowSubtreeReplacement`, the opt-in that permits a content-scope
 * `replace`/`delete` to remove a heading's descendant sections (see the guard
 * in {@link VaultOperations}). Kept as the single definition for the REST JSON
 * body, the MCP `vault_patch` tool input, and the OpenAPI `PatchInstruction`
 * component so the three surfaces cannot drift.
 *
 * Cross-field validation is delegated back to the engine's own schema inside a
 * `superRefine` (the engine schema strips the extra field, so the algebra
 * rules it encodes stay identical), which is why consumers must validate with
 * {@link GuardedInstructionInputSchema} and read `.shape` from
 * {@link GuardedInstructionInputObjectSchema}.
 */
export const GuardedInstructionInputObjectSchema =
  InstructionInputObjectSchema.extend({
    allowSubtreeReplacement: z
      .boolean()
      .optional()
      .describe(
        "Opt in to a content-scope replace/delete on a heading (or the document root) that has descendant headings. Without it such an operation is rejected with 409, because the whole subtree would be removed. Use 'within' to address a single body block instead.",
      ),
  });

export const GuardedInstructionInputSchema =
  GuardedInstructionInputObjectSchema.superRefine((input, ctx) => {
    const result = InstructionInputSchema.safeParse(input);
    if (!result.success) {
      for (const issue of result.error.issues) {
        ctx.addIssue(issue);
      }
    }
  });
