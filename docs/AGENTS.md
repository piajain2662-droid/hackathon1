# Learning workflow

~~~mermaid
flowchart TD
 A[Load attempt and submitted answer] --> B[Assess against question and rubric]
 B --> V[Validate structured result and supporting quote]
 V --> M[Append evidence to attempt memory]
 M -->|First diagnostic uncertain| D[Ask one clarifying question]
 D --> W
 M -->|Diagnostic answered| S[Select recovery or transfer activity]
 M -->|Comprehension answered| E[Select standard or scaffolded viva]
 M -->|First viva answered| F[Select reasoning follow-up]
 M -->|Follow-up answered| P[Recommend revision or recovery]
 S --> W[Persist and wait for learner]
 E --> W
 F --> W
 P --> W
~~~

Each submitted turn invokes a compiled LangGraph with a recursion limit of ten. A complete attempt has four scored turns, with one additional clarification when the first diagnostic provides insufficient evidence. No background agent continues spending tokens between answers. Practice checks are explicit and rate limited.

The investigator and assessor use curated rubric functions in demo mode and structured Gemini outputs in live mode. Live generation may use a verified passage to formulate a diagnostic, supply a recovery activity, or ask an answer-dependent follow-up. Source text and learner text are untrusted inputs. Quotation verification checks provenance, and provides limited evidence about semantic accuracy.

The strategist explores an untried method before comparing observed outcomes within the same topic. It uses delayed recall when available, otherwise the latest viva result for that attempt. Small samples and repeated examples limit interpretation. Learners may choose either method in the lab.

The memory node appends the question, answer, method, judgment and supporting evidence. The planner uses both viva turns to decide between recovery and spaced revision. The dashboard, journal, knowledge map and educator view read these stored records. Classroom insights and scheduling use explicit rules. The implementation combines related educational responsibilities in shared nodes and services.

Viva turns can record individual findings for conceptual accuracy, depth, reasoning, practical application and completeness. The verifier retains a finding only when its quoted evidence appears in the learner's answer. The student report shows the criterion and quote for each assessed turn. Contradictory findings across turns appear as mixed evidence. Missing findings, including those in earlier attempts, appear as unassessed. The classroom projection shares dimension outcomes only.
