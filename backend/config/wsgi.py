"""
WSGI config for config project.

It exposes the WSGI callable as a module-level variable named ``application``.
"""

import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

application = get_wsgi_application()


def _ensure_vercel_sqlite_ready():
    if not os.getenv('VERCEL'):
        return
    try:
        from django.conf import settings
        from django.core.management import call_command
        from django.db import connection

        if settings.DATABASES['default']['ENGINE'] != 'django.db.backends.sqlite3':
            return

        existing_tables = connection.introspection.table_names()
        if 'accounts_user' not in existing_tables:
            call_command('migrate', interactive=False, verbosity=0)

        from questions.models import Question, QuestionCategory, QuestionOption
        from tests.models import TestConfiguration

        if not TestConfiguration.objects.filter(is_active=True).exists():
            TestConfiguration.objects.create(total_questions=30, duration_minutes=240, allow_guest_test=True)

        if Question.objects.count() == 0:
            categories = [
                ('Numerical Reasoning', 'numerical-reasoning', 1),
                ('Logical Reasoning', 'logical-reasoning', 2),
                ('Pattern Recognition', 'pattern-recognition', 3),
                ('Abstract Reasoning', 'abstract-reasoning', 4),
                ('Spatial Reasoning', 'spatial-reasoning', 5),
                ('Verbal Reasoning', 'verbal-reasoning', 6),
            ]
            cat_objs = {}
            for name, slug, order in categories:
                cat_objs[name], _ = QuestionCategory.objects.get_or_create(
                    slug=slug, defaults={'name': name, 'display_order': order, 'is_active': True}
                )

            def add_q(cat_name, diff, text, expl, opts):
                q = Question.objects.create(
                    category=cat_objs[cat_name],
                    difficulty=diff,
                    question_text=text,
                    explanation=expl,
                    is_active=True,
                )
                for idx, (opt_text, is_correct) in enumerate(opts, 1):
                    QuestionOption.objects.create(
                        question=q, option_text=opt_text, is_correct=is_correct, display_order=idx
                    )

            for k in range(1, 31):
                a, d = k * 3 + 2, k + 4
                seq = [a, a + d, a + 2 * d, a + 3 * d]
                ans = a + 4 * d
                add_q('Numerical Reasoning', 'medium', f'What number completes the arithmetic sequence: {seq[0]}, {seq[1]}, {seq[2]}, {seq[3]}, ?', f'Each term increases by {d}.', [(str(ans), True), (str(ans + 2), False), (str(ans - 3), False), (str(ans + d), False)])

                n1, n2 = k + 2, (k + 2) * 2
                add_q('Logical Reasoning', 'medium', f'Logic Puzzle #{k}: If all {n1} Alpha nodes connect to Beta, and Beta connects to {n2} Gamma nodes, how many Gamma nodes are reachable from Beta?', f'Beta connects directly to {n2} Gamma nodes.', [(str(n2), True), (str(n1), False), (str(n1 + n2), False), (str(n2 + 2), False)])

                base = k + 1
                s = [base, base * 2, base * 4, base * 8]
                pans = base * 16
                add_q('Pattern Recognition', 'medium', f'Identify the next term in the doubling pattern: {s[0]}, {s[1]}, {s[2]}, {s[3]}, ?', f'Each term doubles the previous: {s[3]} x 2 = {pans}.', [(str(pans), True), (str(pans - base), False), (str(pans + base * 2), False), (str(s[3] + base), False)])

                sides = (k % 5) + 3
                add_q('Abstract Reasoning', 'medium', f'Abstract Analogy #{k}: Shape A has {sides} sides. Shape B doubles the sides. How many sides does Shape B have?', f'Doubling {sides} yields {sides * 2}.', [(str(sides * 2), True), (str(sides + 2), False), (str(sides * 3), False), (str(sides + 1), False)])

                deg = (k * 90) % 360
                next_deg = (deg + 90) % 360
                add_q('Spatial Reasoning', 'medium', f'Spatial Rotation #{k}: A cube faces {deg}° clockwise. After one additional 90° clockwise turn, what angle does it face?', f'{deg}° + 90° = {next_deg}°.', [(f'{next_deg}°', True), (f'{(next_deg + 90) % 360}°', False), (f'{(next_deg + 180) % 360}°', False), (f'{deg}°', False)])

                pairs = [
                    ('Expand', 'Contract', 'Ascend', 'Descend', ['Rise', 'Climb', 'Hover']),
                    ('Lucid', 'Obscure', 'Candid', 'Deceptive', ['Honest', 'Open', 'Plain']),
                    ('Brief', 'Prolonged', 'Scarce', 'Abundant', ['Rare', 'Minimal', 'Sparse']),
                    ('Harmony', 'Discord', 'Order', 'Chaos', ['Structure', 'Balance', 'Peace']),
                    ('Cautious', 'Reckless', 'Diligent', 'Negligent', ['Careful', 'Focused', 'Steady']),
                    ('Amplify', 'Diminish', 'Accelerate', 'Decelerate', ['Speed', 'Boost', 'Propel']),
                ]
                pa, pb, pc, p_ans, dists = pairs[(k - 1) % len(pairs)]
                add_q('Verbal Reasoning', 'medium', f'Verbal Analogy ({k}): {pa} is to {pb} as {pc} is to ___?', f'Antonym of {pc} is {p_ans}.', [(p_ans, True), (dists[0], False), (dists[1], False), (dists[2], False)])
    except Exception:
        pass


_ensure_vercel_sqlite_ready()
