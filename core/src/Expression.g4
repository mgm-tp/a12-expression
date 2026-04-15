grammar Expression;

program
	: element* EOF
	;

element
	: tokenElement
	| valueElement
	| operationElement
	;

tokenElement
	: NEWPARAGRAPH
	| NEWLINE
	;

valueElement
	: stringValue
	| fieldValue
	| multilingualValue
	;

stringValue: QUOTE_STRING;

fieldValue: '[' fieldName ']';

operationElement
	: groupOperation
	| caseOperation
	;

groupOperation: 'kontext' '(' fieldName delimiterOption ')' '{' element+ '}';

delimiterOption: (',' 'delimiter' '=' stringValue)?;

caseOperation: 'case' fieldValue operator stringValue '{' element+ '}';

operator: '!=' | '=';

multilingualValue: '(' localizedTexts ')';

localizedTexts: localizedText (',' localizedText)*;

localizedText: locale ':' stringValue;

locale: localeChar+;

localeChar
    : CHAR
    | DIGIT
    | UNDERSCORE
    ;

fieldName: fieldNameChar+;

fieldNameChar
	: CHAR
	| DIGIT
	| UNDERSCORE
	| DASH
	;

CHAR: [A-Za-z];

DIGIT: [0-9];

DASH: '-';

UNDERSCORE: '_';

QUOTE_STRING : '"' ( '\\"' | . | [\n\r\t] )*? '"';

NEWPARAGRAPH : '\n'([ \t]*'\n')([ \t]*'\n')+;

NEWLINE: '\n'[ \t]*'\n';

SKIPPED_WHITESPACE: [ \t\r\n] -> skip;

INVALID: . ;
