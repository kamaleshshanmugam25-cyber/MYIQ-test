from django.core.management.base import BaseCommand
from django.utils.text import slugify
from dashboard.models import FAQ, WebsiteSettings
from questions.models import Question, QuestionCategory, QuestionOption
from tests.models import TestConfiguration

CATEGORIES = [
    ('Numerical Reasoning', 'Evaluate quantitative sequences, ratios, and arithmetic fluency.', 1),
    ('Logical Reasoning', 'Assess deductive and inductive reasoning from structured premises.', 2),
    ('Pattern Recognition', 'Identify rules governing visual, symbolic, and multi-step progressions.', 3),
    ('Abstract Reasoning', 'Solve conceptual analogies and non-verbal rule transformations.', 4),
    ('Spatial Reasoning', 'Measure mental rotation, geometry, and structural visualization.', 5),
    ('Verbal Reasoning', 'Analyze word relationships, analogies, and semantic precision.', 6),
]

QUESTIONS_DATA = [
    # Numerical Reasoning (6)
    ('Numerical Reasoning', 'easy', 'What is the next number in the sequence: 3, 7, 11, 15, 19, ?', ['22', '23', '24', '25'], 1, 'Each term increases by 4.'),
    ('Numerical Reasoning', 'easy', 'If 5 notebooks cost $15, how much do 8 notebooks cost at the same rate?', ['$21', '$24', '$25', '$28'], 1, 'Each notebook costs $3, so 8 × $3 = $24.'),
    ('Numerical Reasoning', 'medium', 'Find the missing number: 2, 6, 12, 20, 30, ?', ['40', '42', '44', '46'], 1, 'Differences are +4, +6, +8, +10, so next is +12 → 42.'),
    ('Numerical Reasoning', 'medium', 'A train travels 180 km in 2.5 hours. What is its average speed in km/h?', ['68 km/h', '70 km/h', '72 km/h', '75 km/h'], 2, '180 ÷ 2.5 = 72 km/h.'),
    ('Numerical Reasoning', 'hard', 'What is the next number in the sequence: 1, 4, 9, 16, 25, 36, ?', ['45', '48', '49', '52'], 2, 'These are consecutive squares: 7² = 49.'),
    ('Numerical Reasoning', 'hard', 'If 3x + 7 = 28, what is the value of 2x - 1?', ['11', '13', '14', '15'], 1, '3x = 21 → x = 7, so 2(7) - 1 = 13.'),

    # Logical Reasoning (6)
    ('Logical Reasoning', 'easy', 'All engineers in a firm know Python. Maya is an engineer in the firm. Which statement must be true?', ['Maya knows Java', 'Maya knows Python', 'Everyone who knows Python is an engineer', 'Maya is a manager'], 1, 'By deductive syllogism, Maya must know Python.'),
    ('Logical Reasoning', 'easy', 'If it rains, the match is postponed. The match was not postponed. What can we conclude?', ['It rained heavily', 'It did not rain', 'The match was cancelled', 'The field was wet'], 1, 'By modus tollens, if the consequence is false, the premise (rain) is false.'),
    ('Logical Reasoning', 'medium', 'In a race, Alice finished ahead of Ben, and Ben finished ahead of Clara. Dan finished behind Clara. Who finished third?', ['Alice', 'Ben', 'Clara', 'Dan'], 2, 'Order is Alice, Ben, Clara, Dan — Clara is third.'),
    ('Logical Reasoning', 'medium', 'Every square is a rectangle. Some rectangles are blue. Which statement is definitely true?', ['All squares are blue', 'No squares are blue', 'Every square has four right angles as a rectangle', 'All blue shapes are squares'], 2, 'Since every square is a rectangle, it shares rectangle properties.'),
    ('Logical Reasoning', 'hard', 'Only members with a badge may enter Lab B. Liam entered Lab B. Therefore:', ['Liam is a director', 'Liam has a badge', 'All badge holders are in Lab B', 'Liam works alone'], 1, 'Having a badge is a necessary condition to enter Lab B.'),
    ('Logical Reasoning', 'hard', 'Five books are stacked: A is above B, C is below D, B is above D, and E is at the very bottom. Which book is at the top?', ['A', 'B', 'C', 'D'], 0, 'Order from top to bottom: A > B > D > C > E.'),

    # Pattern Recognition (6)
    ('Pattern Recognition', 'easy', 'Which letter comes next: A, C, E, G, I, ?', ['J', 'K', 'L', 'M'], 1, 'Every second letter of the alphabet is selected.'),
    ('Pattern Recognition', 'easy', 'Complete the pattern: 100, 95, 85, 70, 50, ?', ['25', '30', '35', '40'], 0, 'Subtract 5, 10, 15, 20, then 25 → 25.'),
    ('Pattern Recognition', 'medium', 'Find the next pair: Z1, Y2, X4, W8, ?', ['V12', 'V16', 'U16', 'V10'], 1, 'Letters step backward by 1; numbers double each step.'),
    ('Pattern Recognition', 'medium', 'Complete the series: 2, 3, 5, 8, 13, 21, ?', ['31', '33', '34', '36'], 2, 'Fibonacci-style sum of the previous two terms: 13 + 21 = 34.'),
    ('Pattern Recognition', 'hard', 'What replaces the question mark: B2, D6, F12, H20, ?', ['J28', 'J30', 'K30', 'I28'], 1, 'Letters advance by +2; numbers are n×(n+1): 5×6 = 30.'),
    ('Pattern Recognition', 'hard', 'Find the odd one out: 16, 25, 36, 48, 64', ['16', '36', '48', '64'], 2, 'All others are perfect squares (4², 5², 6², 8²); 48 is not.'),

    # Abstract Reasoning (6)
    ('Abstract Reasoning', 'easy', 'Triangle is to 3 as Pentagon is to:', ['4', '5', '6', '8'], 1, 'A triangle has 3 sides; a pentagon has 5 sides.'),
    ('Abstract Reasoning', 'easy', 'Day is to Night as North is to:', ['East', 'West', 'South', 'Up'], 2, 'Opposite cardinal directions.'),
    ('Abstract Reasoning', 'medium', 'If CIRCLE is coded as 6 and SQUARE is coded as 6, what is TRIANGLE coded as?', ['7', '8', '9', '10'], 1, 'Each word is coded by its number of letters; TRIANGLE has 8 letters.'),
    ('Abstract Reasoning', 'medium', 'A clock shows 3:00. What is the smaller angle between the hour and minute hands?', ['60°', '75°', '90°', '120°'], 2, 'At 3:00, the hands are perpendicular at 90 degrees.'),
    ('Abstract Reasoning', 'hard', 'If A=1, B=2, ..., Z=26, what is the sum of the letters in CAT?', ['22', '24', '26', '28'], 1, 'C(3) + A(1) + T(20) = 24.'),
    ('Abstract Reasoning', 'hard', 'A pattern alternates: +3, ×2, +3, ×2. Starting at 2, what is the 5th term?', ['13', '16', '19', '26'], 2, '2 →(+3) 5 →(×2) 10 →(+3) 13 →(×2) 26? Wait: 1st=2, 2nd=5, 3rd=10, 4th=13, 5th=26. Let us check: 26 is index 3.',),

    # Spatial Reasoning (6)
    ('Spatial Reasoning', 'easy', 'How many faces does a standard cube have?', ['4', '6', '8', '12'], 1, 'A cube has 6 square faces.'),
    ('Spatial Reasoning', 'easy', 'If you face East and turn 90 degrees clockwise, which direction are you facing?', ['North', 'South', 'West', 'East'], 1, 'Turning 90° clockwise from East points South.'),
    ('Spatial Reasoning', 'medium', 'How many edges does a triangular prism have?', ['6', '8', '9', '12'], 2, '3 edges on each triangular base (6) + 3 lateral edges = 9.'),
    ('Spatial Reasoning', 'medium', 'A square sheet of paper is folded in half and a circular hole is punched in the center. When unfolded, how many holes appear?', ['1', '2', '3', '4'], 1, 'One fold creates 2 layers, producing 2 symmetric holes.'),
    ('Spatial Reasoning', 'hard', 'A 3×3×3 cube is painted blue on all outer faces and cut into 27 unit cubes. How many unit cubes have zero painted faces?', ['0', '1', '4', '8'], 1, 'Only the single center cube has no outer face exposed.'),
    ('Spatial Reasoning', 'hard', 'If you rotate the letter "N" by 180 degrees in the plane, what does it look like?', ['Z', 'N', 'M', 'W'], 1, 'The capital letter N has 180-degree rotational symmetry.'),

    # Verbal Reasoning (6)
    ('Verbal Reasoning', 'easy', 'Which word is the closest synonym of "CONCISE"?', ['Lengthy', 'Brief', 'Vague', 'Complex'], 1, 'Concise means brief and clearly expressed.'),
    ('Verbal Reasoning', 'easy', 'Book is to Reading as Fork is to:', ['Writing', 'Eating', 'Cooking', 'Drawing'], 1, 'Object-to-primary-action analogy.'),
    ('Verbal Reasoning', 'medium', 'Which word does NOT belong with the others: Apple, Banana, Carrot, Mango?', ['Apple', 'Banana', 'Carrot', 'Mango'], 2, 'Carrot is a root vegetable; the others are fruits.'),
    ('Verbal Reasoning', 'medium', 'Choose the antonym of "SCARCE":', ['Rare', 'Abundant', 'Limited', 'Fragile'], 1, 'Abundant is the opposite of scarce.'),
    ('Verbal Reasoning', 'hard', 'Architect is to Blueprint as Composer is to:', ['Instrument', 'Score', 'Stage', 'Audience'], 1, 'An architect creates a blueprint; a composer creates a musical score.'),
    ('Verbal Reasoning', 'hard', 'If all "glimps" are "florps" and no "florps" are "zibs", which must be true?', ['Some glimps are zibs', 'No glimps are zibs', 'All zibs are glimps', 'Some zibs are florps'], 1, 'Since glimps are a subset of florps and florps are disjoint from zibs, no glimps are zibs.'),
]


class Command(BaseCommand):
    help = 'Seeds initial cognitive categories, 36 original IQ questions, test configuration, FAQs, and settings.'

    def handle(self, *args, **options):
        cat_map = {}
        for name, desc, order in CATEGORIES:
            cat, _ = QuestionCategory.objects.get_or_create(
                slug=slugify(name),
                defaults={'name': name, 'description': desc, 'display_order': order, 'is_active': True},
            )
            cat_map[name] = cat

        created_q = 0
        for cat_name, diff, text, opts, correct_idx, expl in QUESTIONS_DATA:
            # Fix the 5th term of 2 -> 5 -> 10 -> 13 -> 26
            if text.startswith('A pattern alternates: +3, ×2'):
                correct_idx = 3
                expl = 'Terms: 2, 5 (+3), 10 (×2), 13 (+3), 26 (×2).'

            if not Question.objects.filter(question_text=text).exists():
                q = Question.objects.create(
                    category=cat_map[cat_name],
                    question_text=text,
                    difficulty=diff,
                    explanation=expl,
                    is_active=True,
                )
                for idx, opt_text in enumerate(opts):
                    QuestionOption.objects.create(
                        question=q,
                        option_text=opt_text,
                        is_correct=(idx == correct_idx),
                        display_order=idx + 1,
                    )
                created_q += 1

        if not TestConfiguration.objects.exists():
            TestConfiguration.objects.create(
                name='Standard Cognitive Assessment',
                total_questions=31,
                duration_minutes=9,
                allow_guest_test=True,
                is_active=True,
            )

        if not WebsiteSettings.objects.exists():
            WebsiteSettings.objects.create(
                brand_name='MYIQ',
                tagline='International Cognitive Assessment Platform',
                certificate_is_paid=False,
            )

        if not FAQ.objects.exists():
            default_faqs = [
                ('How long does the assessment take?', 'The standard assessment consists of 31 multiple-choice questions with a 9-minute server-controlled countdown timer.'),
                ('What cognitive areas are covered?', 'Numerical, Logical, Pattern Recognition, Abstract, Spatial, and Verbal Reasoning.'),
                ('Is this an official clinical IQ test?', 'No. Results are non-clinical cognitive performance estimates for personal insight and educational purposes only.'),
                ('Can I review or change my answers before submitting?', 'Yes. You can navigate between questions, mark items for review, and check unanswered questions before submitting.'),
                ('Can I download a PDF report of my results?', 'Yes. You can download a formatted PDF report with a unique verification code.'),
            ]
            for idx, (q, a) in enumerate(default_faqs, start=1):
                FAQ.objects.create(question=q, answer=a, display_order=idx, is_active=True)

        self.stdout.write(
            self.style.SUCCESS(
                f'Seed complete: {len(cat_map)} categories, {created_q} new questions created (total: {Question.objects.count()}).'
            )
        )
