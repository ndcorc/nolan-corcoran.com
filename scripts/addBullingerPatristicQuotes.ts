/**
 * Import patristic quotes from Bullinger's Decades (idempotent).
 * Skips duplicates; upgrades overlapping rows when the Bullinger text is more extensive.
 *
 * After running:
 *   SANITY_API_WRITE_TOKEN=<token> yarn migrate:patristic-quotes
 */
import fs from 'fs';
import path from 'path';
import {
    formatSubtopics,
    parsePatristicQuotesCsv,
    parseSubtopics,
    type PatristicQuoteCsvRow
} from './lib/patristicQuotesCsv';
import { normalizeQuoteText } from './lib/parsePatristicsCanonDocx';

const CSV_PATH = path.join(process.cwd(), 'data/patristic_quotes_complete.csv');
const BULLINGER = 'Bullinger — Decades';

const NEW_QUOTES: PatristicQuoteCsvRow[] = [
    {
        ID: 'FC984',
        Father: 'Tertullian',
        Died_AD: 'c.220',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'they are heretics, and not men of the right faith, who draw some odd things out of the scriptures for their own purpose, not having any respect to the rest. But by that means, they pick out for themselves a certain few testimonies which they would have altogether believed, the whole scripture in the meantime questioning it, because indeed the fewer places must be understood according to the meaning of those that are more numerous.',
        Topic: 'The Sufficiency of Scripture',
        Subtopics: 'Sola Scriptura',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '1-3. THE THIRD SERMON: THE SENSE OF THE WORD OF GOD',
        Notes:
            'Bullinger cites Tertullian against proof-texting isolated verses apart from the whole Scripture. Decades, first decade.'
    },
    {
        ID: 'FC985',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'On Christian Doctrine (via Bullinger)',
        Source_Ref: 'bk. 3, ch. 9',
        Quote_Text:
            'The Lord himself, and the apostles in their doctrine, have left us few things instead of many; and those are most easy to do, most reverend in understanding, and most pure in observing. Such are baptism and the celebration of the body and blood of the Lord. When every man receives these sacraments, being instructed, he acknowledges what they refer to, so that we will not worship them with carnal servitude or bondage, but rather with spiritual freedom or liberty. To follow the letter, and to take the signs instead of the things which are signified by them, is a point of servile weakness',
        Topic: 'The Eucharist',
        Subtopics: 'Figurative Language|Spiritual Reception',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '5-6. THE SIXTH SERMON: OF SIGNS & SACRAMENTS.',
        Notes:
            'Augustine on sacramental worship: signs must not be taken for the things signified. Bullinger cites against carnal literalism in the Supper.'
    },
    {
        ID: 'FC986',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'On Christian Doctrine (via Bullinger)',
        Source_Ref: 'bk. 3, ch. 5',
        Quote_Text:
            'First of all, you must beware, lest you take a figurative statement according to the letter. For what the apostle says, agrees with this: The letter kills, but the spirit gives life. For when that which is spoken figuratively, is taken as though it were spoken properly, it is carnally understood. Nor is there anything that may more agreeably be termed the death of the soul, than when that in which we excel beasts — which is understanding or knowledge — is made subject to the flesh, by following the letter.',
        Topic: 'The Eucharist',
        Subtopics: 'Figurative Language',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '5-6. THE SIXTH SERMON: OF SIGNS & SACRAMENTS.',
        Notes:
            'Augustine warns against carnal literalism in figurative sacramental speech. Bullinger, Decades.'
    },
    {
        ID: 'FC987',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'On Christian Doctrine (via Bullinger)',
        Source_Ref: 'bk. 3, ch. 16',
        Quote_Text:
            'Unless you eat the flesh of the Son of Man, and drink his blood, you have no life in you. He seems to command some horrible offence or wicked deed; therefore, it is figurative speech: it commands us to communicate with the passion of Christ, and to comfortably and profitably lay up in our remembrance, that his flesh was crucified and wounded for us.',
        Topic: 'The Eucharist',
        Subtopics: 'Figurative Language|Spiritual Eating',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '5-6. THE SIXTH SERMON: OF SIGNS & SACRAMENTS.',
        Notes:
            'Augustine on John 6: figurative, not literal cannibalism. Bullinger, Decades.'
    },
    {
        ID: 'FC988',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'On the Catechising of the Uninstructed (via Bullinger)',
        Source_Ref: 'ch. 6',
        Quote_Text:
            'Let the new Christian man be taught concerning the sacraments, that they are visible signs of heavenly things, and that invisible things are to be honoured in them; nor is that sign, after it is blessed and sanctified, to be so taken as it is daily used. It must also be told what that phrase signifies which he hears; and what thing is given in the sign, for which it is a representation.',
        Topic: 'The Eucharist',
        Subtopics: 'Figurative Language|Two Modes of Presence',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '5-6. THE SIXTH SERMON: OF SIGNS & SACRAMENTS.',
        Notes:
            'Augustine: sacramental signs point to heavenly realities; consecrated elements are not common bread. Bullinger, Decades.'
    },
    {
        ID: 'FC989',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Against the Letters of Petilian (via Bullinger)',
        Source_Ref: 'bk. 2, ch. 27',
        Quote_Text:
            'The sacraments of the Jews were different from ours in the outward tokens, but in the things which were signified, they were equal and all one.',
        Topic: 'The Eucharist',
        Subtopics: 'Figurative Language',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '5-7. THE SEVENTH SERMON: OF SACRAMENTS, GRACE, & FAITH.',
        Notes:
            'Augustine on unity of old and new covenant sacraments in the thing signified. Bullinger, Decades.'
    },
    {
        ID: 'FC990',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Tractates on John (via Bullinger)',
        Source_Ref: 'Tract. 26',
        Quote_Text:
            'Christ is the bread which came down from heaven; Manna signified this bread; the altar of God signified this bread. Those were sacraments. They are diverse in signs, but equal in the thing signified.',
        Topic: 'The Eucharist',
        Subtopics: 'Figurative Language|Spiritual Eating',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '5-7. THE SEVENTH SERMON: OF SACRAMENTS, GRACE, & FAITH.',
        Notes:
            'Augustine on manna and sacramental signification. Bullinger, Decades.'
    },
    {
        ID: 'FC991',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Tractates on John (via Bullinger)',
        Source_Ref: 'Tract. 45',
        Quote_Text:
            'Before the coming of our Lord Jesus Christ, when he came humbly in the flesh, there were just and righteous men, who so believed in him that was then to come, as we believe in him that now has come. The times were changed, but not the faith; All is one faith, in diverse signs',
        Topic: 'Justification by Faith Alone',
        Subtopics: 'Sola Fide',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '5-7. THE SEVENTH SERMON: OF SACRAMENTS, GRACE, & FAITH.',
        Notes:
            'Augustine: one faith under diverse sacramental signs across the covenants. Bullinger, Decades.'
    },
    {
        ID: 'FC992',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'On the 77th Psalm (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'They had the same food and drink in their sacraments, which we have in ours; they were the same in signification, but not in likeness. For the self-same Christ was figured to them in the rock, but manifested to us in the flesh. But God was not well pleased with all of them. All truly ate one spiritual food, and drank one spiritual drink, which signified some spiritual thing. But God had no delight in all of them. And though the sacraments were common to all, yet grace was not common to all, which is the pith of the sacraments.',
        Topic: 'The Eucharist',
        Subtopics: 'Efficacy of Sacraments|Figurative Language',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '5-7. THE SEVENTH SERMON: OF SACRAMENTS, GRACE, & FAITH.',
        Notes:
            'Augustine: sacraments common to all participants but grace not common — key for Bullinger against ex opere operato. Decades.'
    },
    {
        ID: 'FC993',
        Father: 'Chrysostom',
        Died_AD: 'c.347-407',
        Era: 'Greek Patristic',
        Source_Work: 'Homilies (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'I cannot prove that the one who works the works of righteousness, without faith, enjoys eternal life. But I can show, by good proof, that the one who believed, without works, both lived and obtained the kingdom of heaven.',
        Topic: 'Justification by Faith Alone',
        Subtopics: 'Sola Fide',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '3-9. THE NINTH SERMON: OF CHRISTIAN LIBERTY.',
        Notes:
            'Bullinger cites Chrysostom for faith without works obtaining the kingdom. Consult Chrysostom for verbatim wording.'
    },
    {
        ID: 'FC994',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'I acknowledge that original sin is, by condition and contagion, born in and with all those who are begotten by the act of a man and a woman; and I know that we are the sons of wrath. Nor am I in any way against this disease and condition being called sin, as Paul terms it. Indeed, it is such a sin that all those who are born in it, are the enemies and adversaries of God Almighty.',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '3-9. THE NINTH SERMON: OF CHRISTIAN LIBERTY.',
        Notes:
            'Augustine on inherited sin from conception. Bullinger, Decades.'
    },
    {
        ID: 'FC995',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'There are three things by which sin is accomplished: suggestion, desire, and consent. Suggestion is wrought by the memory, or the senses of the body; such as when we see, hear, smell, taste, or touch anything that moves us to sin.',
        Topic: 'Original Sin',
        Subtopics: 'Total Depravity',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '3-9. THE NINTH SERMON: OF CHRISTIAN LIBERTY.',
        Notes:
            'Augustine on the stages of sin (suggestion, desire, consent). Bullinger, Decades.'
    },
    {
        ID: 'FC996',
        Father: 'Cyprian',
        Died_AD: 'c.200-258',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'When we have departed from here, there is then no place of repentance; satisfaction is of no value. Here life is either lost or gotten.',
        Topic: 'Purgatory',
        Subtopics: 'Souls Cannot Return',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '4-10. THE TENTH SERMON: OF MAN\'S SOUL AND SALVATION.',
        Notes:
            'Cyprian: no repentance after death. Bullinger against purgatory and post-mortem satisfaction.'
    },
    {
        ID: 'FC997',
        Father: 'Tertullian',
        Died_AD: 'c.220',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'Believe and live; and you who now persecute us for a time, will rejoice with us forever. Once you are out of this life, there is then no place for repentance, nor any effect of satisfaction.',
        Topic: 'Purgatory',
        Subtopics: 'Souls Cannot Return',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '3-5. THE FIFTH SERMON: THE CEREMONIAL LAW.',
        Notes:
            'Tertullian (cited in Bullinger\'s discussion of penance): repentance unavailable after this life. Decades.'
    },
    {
        ID: 'FC998',
        Father: 'Cyprian',
        Died_AD: 'c.200-258',
        Era: 'Latin Patristic',
        Source_Work: 'Epistle to Cornelius (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'Since it is ordained by us all, and it is just and right that every man\'s cause should be heard where the crime is committed; and to every individual pastor a portion of the flock is appointed which each one must govern and give an account of his doings before the Lord',
        Topic: 'The Church',
        Subtopics: 'Visible Church',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '5-2. THE SECOND SERMON: THERE IS ONE CATHOLIC CHURCH.',
        Notes:
            'Cyprian on local episcopal jurisdiction. Bullinger cites against universal Roman primacy. Decades.'
    },
    {
        ID: 'FC999',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'They should not therefore be thought to be in the body of Christ (which is the church or congregation) because they are corporally partakers of his sacraments. For in such, they are also holy; but to those who use and receive them unworthily, they will be enforceable to their greater judgment.',
        Topic: 'The Church',
        Subtopics: 'Visible Church',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '5-6. THE SIXTH SERMON: OF SIGNS & SACRAMENTS.',
        Notes:
            'Augustine: outward sacramental participation does not place one in Christ\'s body. Bullinger, Decades.'
    },
    {
        ID: 'FC1000',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'Even He works conversion and brings it to pass, who warns us outwardly by his ministers with the signs of things — but inwardly by himself, teaching us with the very things themselves.',
        Topic: 'Predestination',
        Subtopics: 'Effectual Calling',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '1-4. THE FOURTH SERMON: OF TRUE FAITH',
        Notes:
            'Augustine (Epistle to the Circenses, via Bullinger): God works conversion inwardly, not merely through outward ministry. Decades.'
    },
    {
        ID: 'FC1001',
        Father: 'Cyprian',
        Died_AD: 'c.200-258',
        Era: 'Latin Patristic',
        Source_Work: 'Exposition of the Creed (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'It is to be known truly, that in the creed of the Latin church, this is not added, He descended into hell; nor yet is this clause received in the churches of the east.',
        Topic: 'Christology',
        Subtopics: 'Two Natures',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '1-8. THE EIGHTH SERMON: THE APOSTLES\' CREED, Art. 5-8.',
        Notes:
            'Cyprian on regional variation in the creed; Bullinger discusses descent into hell as the grave, not purgatory.'
    },
    {
        ID: 'FC1002',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'Christ our Lord, according to the measure of his body, is in some one place of heaven.',
        Topic: 'The Eucharist',
        Subtopics: 'Christ\'s Body in One Place',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '1-8. THE EIGHTH SERMON: THE APOSTLES\' CREED, Art. 5-8.',
        Notes:
            'Augustine on the localized ascended body of Christ. Bullinger against ubiquity in the Supper.'
    },
    {
        ID: 'FC1003',
        Father: 'Cyprian',
        Died_AD: 'c.200-258',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'To sit at the right hand of the Father, is the mystery of his flesh taken up into heaven.',
        Topic: 'Christology',
        Subtopics: 'Two Natures',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '1-8. THE EIGHTH SERMON: THE APOSTLES\' CREED, Art. 5-8.',
        Notes:
            'Cyprian on Christ\'s ascended flesh at the Father\'s right hand. Bullinger, Decades.'
    },
    {
        ID: 'FC1004',
        Father: 'Basil the Great',
        Died_AD: 'c.330-379',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'I would not doubt to call both the stalk of a root, the brook of a spring-head, and a beam of the sun, by the name son; for every original is a parent, and everything that issues from that original is a son. Much more, then, even the Word of God may properly have the name of Son. And yet, just as the stalk is not separated from the root, nor the brook from the spring-head, nor the beam from the sun — no more is the Word separated from God.',
        Topic: 'The Trinity',
        Subtopics: 'Eternal Generation',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '4-9. THE NINTH SERMON: OF THE LORD\'S HOLY SUPPER.',
        Notes:
            'Basil on analogical language for eternal generation of the Son. Bullinger on the Trinity; consult Basil for context.'
    },
    {
        ID: 'FC1005',
        Father: 'Cyril of Alexandria',
        Died_AD: 'c.376-444',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'True faith is in God the Father, and in the Son, not simply, but incarnate, and in the Holy Ghost. For the holy and consubstantial Trinity is distinguished by the differences of names, that is, by the properties of the persons.',
        Topic: 'The Trinity',
        Subtopics: 'Person and Hypostasis',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '4-9. THE NINTH SERMON: OF THE LORD\'S HOLY SUPPER.',
        Notes:
            'Cyril on faith in the incarnate Son and tri-personal distinction. Bullinger, Decades.'
    },
    {
        ID: 'FC1006',
        Father: 'Jerome',
        Died_AD: 'c.347-420',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'Do not follow the multitude, which seeks Christ in a distant place, as if he were still resident on the earth. Therefore now, if the whole world, and all the councils in the world, all the kings and princes, indeed, if all the angels and saints, were to command us to believe that Christ is here or there corporally, the commandment of our only Redeemer Jesus Christ, the Son of God, the wisdom of the Father, by whom all things were made, forbids us to believe it.',
        Topic: 'The Eucharist',
        Subtopics: 'Christ\'s Body in One Place|Against Transubstantiation',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '5-9. THE NINTH SERMON: OF THE LORD\'S HOLY SUPPER.',
        Notes:
            'Jerome (via Bullinger) against locating Christ\'s body corporally on earth or the altar. Consult Jerome for verbatim wording.'
    },
    {
        ID: 'FC1007',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'However, let no man think that the celebration of the Lord\'s Supper is left so freely to him, that he need never receive it; for that would be no lawful liberty, but most unlawful licentiousness.',
        Topic: 'The Eucharist',
        Subtopics: 'Figurative Language',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '5-9. THE NINTH SERMON: OF THE LORD\'S HOLY SUPPER.',
        Notes:
            'Augustine: liberty in the Supper is not licence to neglect communion. Bullinger, Decades.'
    },
    {
        ID: 'FC1008',
        Father: 'Irenaeus',
        Died_AD: 'c.130-202',
        Era: 'Greek Patristic',
        Source_Work: 'Against the Heresies (via Bullinger)',
        Source_Ref: 'bk. 1, ch. 3',
        Quote_Text:
            'The church, although it is dispersed throughout the whole world, having obtained this confession and this faith, dwelling together as it were in one house, diligently keeps them, and likewise believes them, as if it had one soul and the same heart; and it preaches, teaches, and agreeably delivers these things, as if it had all one mouth.',
        Topic: 'The Church',
        Subtopics: 'Visible Church',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: 'A DECLARATION OF THE FAITH — IRENAEUS',
        Notes:
            'Irenaeus on the unity of faith across the universal church. Bullinger reproduces from Contra Valentinianos.'
    },
    {
        ID: 'FC1009',
        Father: 'Irenaeus',
        Died_AD: 'c.130-202',
        Era: 'Greek Patristic',
        Source_Work: 'Against the Heresies (via Bullinger)',
        Source_Ref: 'bk. 1, ch. 3',
        Quote_Text:
            'faith is all one and the same, neither does he, who is able to say much of it, say more than should be said: neither does he, who says little, ever make it a whit the less.',
        Topic: 'The Sufficiency of Scripture',
        Subtopics: 'Sola Scriptura',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: 'A DECLARATION OF THE FAITH — IRENAEUS',
        Notes:
            'Irenaeus on the unity and sufficiency of apostolic faith. Bullinger notes that for Irenaeus, apostolic tradition means the Creed.'
    },
    {
        ID: 'FC1010',
        Father: 'Tertullian',
        Died_AD: 'c.220',
        Era: 'Latin Patristic',
        Source_Work: 'On Prescription Against Heretics (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'The rule of faith is that, out of hand, we openly profess what our belief is; which is that by which indeed, we believe that there is one God only, and not any other beside the maker of the world, who by his Word, sent out first of all, brought forth all things out of nothing.',
        Topic: 'The Sufficiency of Scripture',
        Subtopics: 'Sola Scriptura',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: 'A RULE OF FAITH, AFTER TERTULLIAN',
        Notes:
            'Tertullian\'s rule of faith as reproduced in Bullinger\'s Decades. Excerpt; see full rule in Bullinger for Christological articles.'
    },
    {
        ID: 'FC1011',
        Father: 'Council of Chalcedon',
        Died_AD: '451',
        Era: 'Greek Patristic',
        Source_Work: 'Chalcedonian Definition (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'the difference of the natures is not to be taken away because of the unity; but rather, the property of both natures remaining whole and meeting together in one person and one substance, that he is not parted or divided into two persons, but is one and the same Son, the only-begotten Son, God, the Word, our Lord Jesus Christ',
        Topic: 'Christology',
        Subtopics: 'Two Natures',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: 'THE CONFESSION OF FAITH MADE BY THE COUNCIL OF CHALCEDON',
        Notes:
            'Chalcedonian Definition on the two natures of Christ, as quoted by Bullinger. Decades, first decade creeds.'
    },
    {
        ID: 'FC1012',
        Father: 'Tertullian',
        Died_AD: 'c.220',
        Era: 'Latin Patristic',
        Source_Work: 'On the Resurrection of the Flesh (via Bullinger)',
        Source_Ref: '',
        Quote_Text:
            'this word resurrection is not properly spoken of anything, except what first fell. For nothing can rise again except what fell. For we say the resurrection is made by rising again, because it fell',
        Topic: 'Christology',
        Subtopics: 'Two Natures',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '1-8. THE EIGHTH SERMON: THE APOSTLES\' CREED, Art. 5-8.',
        Notes:
            'Tertullian on resurrection language presupposing prior death — Bullinger on the Creed article on Christ\'s resurrection.'
    },
    {
        ID: 'FC1013',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'On Christian Doctrine (via Bullinger)',
        Source_Ref: 'bk. 4, ch. 8',
        Quote_Text:
            'in all their kinds of speech, let them labour chiefly and first of all, to be understood, speaking as plainly as they can, so that only one who is very dull and slow-witted does not understand; or at least, do not let the fault of the hardness and subtlety of the things which we set about to open and declare, be in our own speech, whereby what we speak takes somewhat longer to understand.',
        Topic: 'The Perspicuity of Scripture',
        Subtopics: '',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '5-6. THE SIXTH SERMON: OF SIGNS & SACRAMENTS.',
        Notes:
            'Augustine requires teachers to expound Scripture plainly, not willfully obscurely. Bullinger on sacramental exposition.'
    },
    {
        ID: 'FC1014',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'On Christian Doctrine (via Bullinger)',
        Source_Ref: 'bk. 4',
        Quote_Text:
            'If we fetch examples of the manner of speaking, out of the writings of our canonical authors and doctors (which are easily understood), yet we should not think to also follow them in those phrases in which they have used a profitable and wholesome obscurity.',
        Topic: 'The Perspicuity of Scripture',
        Subtopics: 'Patristic Fallibility',
        Position: 'Reformed',
        Book: BULLINGER,
        Section: '5-6. THE SIXTH SERMON: OF SIGNS & SACRAMENTS.',
        Notes:
            'Augustine: teachers must not imitate patristic deliberate obscurity; exposition should be plain. Bullinger, Decades.'
    }
];

function escapeCsvField(value: string): string {
    if (/[",\n\r]/.test(value)) {
        return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
}

function rowToCsv(row: PatristicQuoteCsvRow): string {
    return [
        row.ID,
        row.Father,
        row.Died_AD,
        row.Era,
        row.Source_Work,
        row.Source_Ref,
        row.Quote_Text,
        row.Topic,
        row.Subtopics,
        row.Position,
        row.Book,
        row.Section,
        row.Notes
    ]
        .map(escapeCsvField)
        .join(',');
}

function mergeSubtopics(existing: string, incoming: string): string {
    return formatSubtopics([...parseSubtopics(existing), ...parseSubtopics(incoming)]);
}

function mergeNotes(existing: string, incoming: string): string {
    const parts = [existing.trim(), incoming.trim()].filter(Boolean);
    return [...new Set(parts)].join(' ');
}

function fatherMatches(a: string, b: string): boolean {
    const na = normalizeQuoteText(a);
    const nb = normalizeQuoteText(b);
    if (na === nb) return true;
    return na.includes(nb) || nb.includes(na);
}

function overlapRatio(a: string, b: string): number {
    const na = normalizeQuoteText(a);
    const nb = normalizeQuoteText(b);
    if (!na || !nb) return 0;
    if (na === nb) return 1;
    if (na.includes(nb)) return nb.length / na.length;
    if (nb.includes(na)) return na.length / nb.length;

    const shorter = na.length < nb.length ? na : nb;
    const longer = na.length < nb.length ? nb : na;
    const snippet = shorter.slice(0, Math.min(80, shorter.length));
    if (snippet.length >= 40 && longer.includes(snippet)) {
        return snippet.length / longer.length;
    }
    return 0;
}

function findExistingMatch(
    rows: PatristicQuoteCsvRow[],
    father: string,
    plain: string
): PatristicQuoteCsvRow | null {
    let best: PatristicQuoteCsvRow | null = null;
    let bestScore = 0;

    for (const row of rows) {
        if (!fatherMatches(row.Father, father)) continue;
        const ratio = overlapRatio(row.Quote_Text, plain);
        if (ratio > bestScore) {
            bestScore = ratio;
            best = row;
        }
    }

    return bestScore >= 0.45 ? best : null;
}

function main() {
    const csv = fs.readFileSync(CSV_PATH, 'utf8');
    const rows = parsePatristicQuotesCsv(csv);
    const existingIds = new Set(rows.map((row) => row.ID.trim()));

    let added = 0;
    let upgraded = 0;
    let skipped = 0;

    for (const incoming of NEW_QUOTES) {
        if (existingIds.has(incoming.ID)) {
            skipped++;
            continue;
        }

        const match = findExistingMatch(rows, incoming.Father, incoming.Quote_Text);
        if (match) {
            const incomingLonger = incoming.Quote_Text.length > match.Quote_Text.length;
            const incomingContains =
                normalizeQuoteText(incoming.Quote_Text).includes(
                    normalizeQuoteText(match.Quote_Text)
                ) && incoming.Quote_Text.length > match.Quote_Text.length + 20;

            if (incomingLonger || incomingContains) {
                match.Quote_Text = incoming.Quote_Text;
                match.Topic = incoming.Topic;
                match.Subtopics = mergeSubtopics(match.Subtopics, incoming.Subtopics);
                match.Notes = mergeNotes(match.Notes, incoming.Notes);
                if (!match.Book.trim()) match.Book = incoming.Book;
                if (!match.Section.trim()) match.Section = incoming.Section;
                upgraded++;
            } else {
                skipped++;
            }
            continue;
        }

        rows.push(incoming);
        existingIds.add(incoming.ID);
        added++;
    }

    const headers = [
        'ID',
        'Father',
        'Died_AD',
        'Era',
        'Source_Work',
        'Source_Ref',
        'Quote_Text',
        'Topic',
        'Subtopics',
        'Position',
        'Book',
        'Section',
        'Notes'
    ];
    fs.writeFileSync(CSV_PATH, `${[headers.join(','), ...rows.map(rowToCsv)].join('\n')}\n`, 'utf8');
    console.log(`Bullinger import: added ${added}, upgraded ${upgraded}, skipped ${skipped}.`);
}

main();
