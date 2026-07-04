export const createDefaultHeader = (name) => {
  return {
    schoolName: 'Public Examination High School',
    examName: 'Summative Examination - I 2026',
    subject: name || 'General Subject',
    grade: 'Class VIII',
    timeAllowed: '2 Hours',
    maxMarks: '50',
    instructions: [
      'Answer all the questions.',
      'Check details block before attempting.',
      'Right side numbers represent question marks.'
    ],
    showStudentDetails: true,
    showMarks: true
  };
};

export const createSamplePaper = () => {
  return {
    id: 'paper_sample_ix_iit',
    name: 'Sample Paper - IX IIT',
    folderId: 'fol_1',
    header: {
      schoolName: 'Public Examination High School',
      examName: 'Summative Examination - I 2026',
      subject: 'Mathematics',
      grade: 'Class IX',
      timeAllowed: '2 Hours',
      maxMarks: '50',
      instructions: [
        'Choose the correct alternative from the options.',
        'LaTeX symbols or code structures are visually typeset.',
        'Calculators or computing devices are prohibited.'
      ],
      showStudentDetails: true,
      showMarks: true
    },
    sections: [
      {
        id: 'sec_1',
        name: 'Section A: Multiple Choice Questions (1 Mark each)',
        questions: [
          {
            id: 'q_geom_1',
            type: 'MCQ',
            text: 'Two circles having same $center$ are called concentric circles.',
            marks: 1,
            difficulty: 'Medium',
            layout: 'row',
            options: [
              { id: 'opt_g1_1', text: 'Center', isCorrect: true },
              { id: 'opt_g1_2', text: 'radius', isCorrect: false },
              { id: 'opt_g1_3', text: 'arc', isCorrect: false },
              { id: 'opt_g1_4', text: 'segment', isCorrect: false }
            ]
          },
          {
            id: 'q_geom_2',
            type: 'MCQ',
            text: 'Degree measure of a circle is $360^\\circ$ degrees.',
            marks: 1,
            difficulty: 'Medium',
            layout: 'row',
            options: [
              { id: 'opt_g2_1', text: '90', isCorrect: false },
              { id: 'opt_g2_2', text: '180', isCorrect: false },
              { id: 'opt_g2_3', text: '270', isCorrect: false },
              { id: 'opt_g2_4', text: '360', isCorrect: true }
            ]
          },
          {
            id: 'q_geom_3',
            type: 'MCQ',
            text: 'If a line intersects a circle in two distinct points, then it is called a secant.',
            marks: 1,
            difficulty: 'Medium',
            layout: 'row',
            options: [
              { id: 'opt_g3_1', text: 'secant', isCorrect: true },
              { id: 'opt_g3_2', text: 'tangent', isCorrect: false },
              { id: 'opt_g3_3', text: 'chord', isCorrect: false },
              { id: 'opt_g3_4', text: 'segment', isCorrect: false }
            ]
          },
          {
            id: 'q_geom_4',
            type: 'MCQ',
            text: 'The longest chord of a circle is its diameter.',
            marks: 1,
            difficulty: 'Easy',
            layout: 'row',
            options: [
              { id: 'opt_g4_1', text: 'Radius', isCorrect: false },
              { id: 'opt_g4_2', text: 'Diameter', isCorrect: true },
              { id: 'opt_g4_3', text: 'Secant', isCorrect: false },
              { id: 'opt_g4_4', text: 'Tangent', isCorrect: false }
            ]
          },
          {
            id: 'q_geom_5',
            type: 'MCQ',
            text: 'The region bounded by a chord and an arc of a circle is called a segment.',
            marks: 1,
            difficulty: 'Medium',
            layout: 'row',
            options: [
              { id: 'opt_g5_1', text: 'Segment', isCorrect: true },
              { id: 'opt_g5_2', text: 'Sector', isCorrect: false },
              { id: 'opt_g5_3', text: 'Quadrant', isCorrect: false },
              { id: 'opt_g5_4', text: 'Circle', isCorrect: false }
            ]
          },
          {
            id: 'q_geom_6',
            type: 'MCQ',
            text: 'The perpendicular from the center of a circle to a chord bisects the chord.',
            marks: 1,
            difficulty: 'Easy',
            layout: 'row',
            options: [
              { id: 'opt_g6_1', text: 'Tri-sects', isCorrect: false },
              { id: 'opt_g6_2', text: 'Bisects', isCorrect: true },
              { id: 'opt_g6_3', text: 'Doubles', isCorrect: false },
              { id: 'opt_g6_4', text: 'None of these', isCorrect: false }
            ]
          },
          {
            id: 'q_geom_7',
            type: 'MCQ',
            text: 'Angle subtended by a diameter at any point on the circle is $90^\\circ$.',
            marks: 1,
            difficulty: 'Medium',
            layout: 'row',
            options: [
              { id: 'opt_g7_1', text: '45°', isCorrect: false },
              { id: 'opt_g7_2', text: '60°', isCorrect: false },
              { id: 'opt_g7_3', text: '90°', isCorrect: true },
              { id: 'opt_g7_4', text: '180°', isCorrect: false }
            ]
          },
          {
            id: 'q_geom_8',
            type: 'MCQ',
            text: 'Equal chords of a circle subtend equal angles at the center.',
            marks: 1,
            difficulty: 'Easy',
            layout: 'row',
            options: [
              { id: 'opt_g8_1', text: 'Equal', isCorrect: true },
              { id: 'opt_g8_2', text: 'Unequal', isCorrect: false },
              { id: 'opt_g8_3', text: 'Supplementary', isCorrect: false },
              { id: 'opt_g8_4', text: 'Complementary', isCorrect: false }
            ]
          },
          {
            id: 'q_geom_9',
            type: 'MCQ',
            text: 'A line that touches a circle at exactly one point is called a tangent.',
            marks: 1,
            difficulty: 'Easy',
            layout: 'row',
            options: [
              { id: 'opt_g9_1', text: 'Secant', isCorrect: false },
              { id: 'opt_g9_2', text: 'Chord', isCorrect: false },
              { id: 'opt_g9_3', text: 'Tangent', isCorrect: true },
              { id: 'opt_g9_4', text: 'Segment', isCorrect: false }
            ]
          },
          {
            id: 'q_geom_10',
            type: 'MCQ',
            text: 'The length of the complete boundary of a circle is called its circumference.',
            marks: 1,
            difficulty: 'Easy',
            layout: 'row',
            options: [
              { id: 'opt_g10_1', text: 'Area', isCorrect: false },
              { id: 'opt_g10_2', text: 'Diameter', isCorrect: false },
              { id: 'opt_g10_3', text: 'Circumference', isCorrect: true },
              { id: 'opt_g10_4', text: 'Sector', isCorrect: false }
            ]
          }
        ]
      },
      {
        id: 'sec_2',
        name: 'Section B: Fill in the Blanks & Short Answers',
        questions: [
          {
            id: 'q_blank_1',
            type: 'Fill in the Blank',
            text: 'The value of the mathematical constant $\\pi$ to two decimal places is ________.',
            marks: 1,
            difficulty: 'Easy',
            layout: 'row',
            answer: '3.14'
          },
          {
            id: 'q_tf_1',
            type: 'True/False',
            text: 'The area of a circle with radius $r$ is given by $2\\pi r$.',
            marks: 1,
            difficulty: 'Medium',
            layout: 'row',
            answer: 'False'
          },
          {
            id: 'q_match_1',
            type: 'Match',
            text: 'Match the algebraic formulas with their corresponding expansions:',
            marks: 4,
            difficulty: 'Medium',
            layout: 'row',
            matches: [
              { id: 'm1', leftText: '$(a+b)^2$', rightText: '$a^2 + 2ab + b^2$' },
              { id: 'm2', leftText: '$(a-b)^2$', rightText: '$a^2 - 2ab + b^2$' },
              { id: 'm3', leftText: '$(a^2 - b^2)$', rightText: '$(a-b)(a+b)$' },
              { id: 'm4', leftText: '$(a+b)^3$', rightText: '$a^3 + 3a^2b + 3ab^2 + b^3$' }
            ]
          },
          {
            id: 'q_short_1',
            type: 'Short Answer',
            text: 'Find the roots of the quadratic equation using the formula:\n$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$\nwhere $a = 1, b = -5, c = 6$.',
            marks: 3,
            difficulty: 'Medium',
            layout: 'row',
            answer: '$x = 2$ and $x = 3$'
          }
        ]
      }
    ]
  };
};
