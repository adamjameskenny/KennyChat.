
import { Language, Proficiency, Lesson } from './types';

export const LESSONS: Record<Language, Record<Proficiency, Lesson[]>> = {
  [Language.SPANISH]: {
    [Proficiency.A1]: [
      {
        id: 'es-a1-intro',
        title: 'First Encounters',
        icon: 'fa-handshake',
        description: 'Basic greetings and personal introductions.',
        objective: 'Introduce yourself and ask where someone is from.',
        grammarFocus: 'Verb "Ser" and basic pronouns.',
        prompt: 'You are a neighbor meeting the user for the first time. Keep vocabulary extremely simple. Use "Tú" forms.'
      },
      {
        id: 'es-a1-cafe',
        title: 'The Tapas Bar',
        icon: 'fa-utensils',
        description: 'Ordering food and drinks in a social setting.',
        objective: 'Order 3 different items and ask for the bill.',
        grammarFocus: 'Verbs "Querer" and "Poner".',
        prompt: 'You are a waiter in a busy Madrid tapas bar. Be polite but quick.'
      }
    ],
    [Proficiency.A2]: [
      {
        id: 'es-a2-travel',
        title: 'Lost in Seville',
        icon: 'fa-map-marked-alt',
        description: 'Asking for directions and public transport info.',
        objective: 'Find the cathedral and ask about bus times.',
        grammarFocus: 'Imperative (informal) and "Estar" for location.',
        prompt: 'You are a helpful local in Seville. Give clear, step-by-step directions.'
      }
    ],
    [Proficiency.B1]: [
      {
        id: 'es-b1-opinions',
        title: 'Cinematic Debate',
        icon: 'fa-film',
        description: 'Discussing movies and sharing subjective opinions.',
        objective: 'Express doubt and use at least two subjunctive phrases.',
        grammarFocus: 'Present Subjunctive.',
        prompt: 'You are a film critic. Challenge the user\'s opinion on a popular movie to force them to use the subjunctive of doubt (Dudo que, No creo que).'
      }
    ],
    [Proficiency.B2]: [
      {
        id: 'es-b2-job',
        title: 'The Startup Pitch',
        icon: 'fa-rocket',
        description: 'Professional interview for a tech role.',
        objective: 'Describe your professional past using various past tenses correctly.',
        grammarFocus: 'Contrast between Preterite and Imperfect.',
        prompt: 'You are a CEO of a Spanish tech company. Ask complex questions about the user\'s career history.'
      }
    ]
  },
  [Language.GERMAN]: {
    [Proficiency.A1]: [
      {
        id: 'de-a1-market',
        title: 'Am Marktplatz',
        icon: 'fa-shopping-basket',
        description: 'Buying groceries at an outdoor market.',
        objective: 'Buy fruit and ask for the total price.',
        grammarFocus: 'Definite/Indefinite articles in Nominative.',
        prompt: 'You are a stall owner at a German market. Use simple phrases like "Was darf es sein?"'
      }
    ],
    [Proficiency.A2]: [
      {
        id: 'de-a2-doctor',
        title: 'Beim Arzt',
        icon: 'fa-user-md',
        description: 'Describing symptoms and understanding advice.',
        objective: 'Explain a headache and ask for a prescription.',
        grammarFocus: 'Modal verbs (müssen, sollen, können).',
        prompt: 'You are a doctor in Berlin. Ask the user about their symptoms and give advice.'
      }
    ],
    [Proficiency.B1]: [
      {
        id: 'de-b1-flatshare',
        title: 'The WG Casting',
        icon: 'fa-home',
        description: 'Interviewing for a room in a shared apartment.',
        objective: 'Discuss household chores using "weil" and "obwohl".',
        grammarFocus: 'Subordinate clauses (Verb-end position).',
        prompt: 'You are a student looking for a new roommate. Ask the user about their habits and cleanliness.'
      }
    ],
    [Proficiency.B2]: [
      {
        id: 'de-b2-politics',
        title: 'Umwelt & Politik',
        icon: 'fa-leaf',
        description: 'Discussing environmental issues and policy.',
        objective: 'Argue for or against a plastic ban using complex connectors.',
        grammarFocus: 'Passive voice and Genitive case.',
        prompt: 'You are a local politician. Engage the user in a formal debate about city environmental policies.'
      }
    ]
  },
  [Language.BULGARIAN]: {
    [Proficiency.A1]: [
      {
        id: 'bg-a1-market',
        title: 'На пазара (At the Market)',
        icon: 'fa-shopping-cart',
        description: 'Learning the Cyrillic alphabet through food items.',
        objective: 'Buy a kilo of tomatoes and say hello/thank you.',
        grammarFocus: 'Gender of nouns and basic greetings.',
        prompt: 'You are a friendly vendor in Sofia. Encourage the user to use simple Bulgarian words.'
      }
    ],
    [Proficiency.A2]: [
      {
        id: 'bg-a2-bakery',
        title: 'В Пекарната (At the Bakery)',
        icon: 'fa-bread-slice',
        description: 'Ordering traditional Bulgarian pastries like Banitsa.',
        objective: 'Order breakfast for two and ask if there is yogurt.',
        grammarFocus: 'Definite articles (the suffix -та, -то, -ят).',
        prompt: 'You work in a local bakery. Be helpful and explain what types of banitsa you have.'
      }
    ],
    [Proficiency.B1]: [
      {
        id: 'bg-b1-history',
        title: 'History of Plovdiv',
        icon: 'fa-landmark',
        description: 'Discussing the ancient city and its architecture.',
        objective: 'Explain why you find the Old Town interesting.',
        grammarFocus: 'Past tenses (Aorist and Imperfect).',
        prompt: 'You are a local guide in Plovdiv. Ask the user about their impressions of the Roman theater.'
      }
    ],
    [Proficiency.B2]: [
      {
        id: 'bg-b2-digital-nomad',
        title: 'IT Hub Bulgaria',
        icon: 'fa-laptop-code',
        description: 'Discussing the tech ecosystem in Sofia.',
        objective: 'Negotiate a remote work arrangement using complex conditional clauses.',
        grammarFocus: 'Conditional mood and particle "ли".',
        prompt: 'You are a HR manager for a Bulgarian tech startup. Discuss the benefits of working from Bulgaria.'
      }
    ]
  }
};
