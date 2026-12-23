package main

import (
	"math"
	"strings"
	"testing"
)

func TestEvaluateExprProgram_AssignmentAndAggregation(t *testing.T) {
	scope := map[string]interface{}{}

	value, err := evaluateExprProgram("@incomes = [4500, 5200, 3800, 6100]", scope)
	if err != nil {
		t.Fatalf("assignment failed: %v", err)
	}

	if _, ok := value.([]interface{}); !ok {
		t.Fatalf("expected assigned list value, got %T", value)
	}

	sumValue, err := evaluateExprProgram("@incomes | filter(# > 4000) | sum", scope)
	if err != nil {
		t.Fatalf("sum pipeline failed: %v", err)
	}

	num, ok := toFloat64(sumValue)
	if !ok || num != 15800 {
		t.Fatalf("expected 15800, got %#v", sumValue)
	}
}

func TestEvaluateExprProgram_AvgFunction(t *testing.T) {
	scope := map[string]interface{}{}

	value, err := evaluateExprProgram("avg([4500, 5200, 3800, 6100])", scope)
	if err != nil {
		t.Fatalf("avg failed: %v", err)
	}

	num, ok := toFloat64(value)
	if !ok || num != 4900 {
		t.Fatalf("expected 4900, got %#v", value)
	}
}

func TestEvaluateExprProgram_CountAndAggregationFunctions(t *testing.T) {
	scope := map[string]interface{}{}

	// Test count as len alias
	countResult, err := evaluateExprProgram("count([4500, 5200, 3800, 6100])", scope)
	if err != nil {
		t.Fatalf("count failed: %v", err)
	}

	num, ok := toFloat64(countResult)
	if !ok || num != 4 {
		t.Fatalf("expected 4 from count, got %#v", countResult)
	}

	// Test count in pipeline
	pipelineValue, pipelineErr := evaluateExprProgram("@incomes = [4500, 5200, 3800, 6100]; @incomes | filter(# > 4000) | count", scope)
	if pipelineErr != nil {
		t.Fatalf("count pipeline failed: %v", pipelineErr)
	}

	pipelineNum, pipelineOK := toFloat64(pipelineValue)
	if !pipelineOK || pipelineNum != 3 {
		t.Fatalf("expected 3 from count pipeline, got %#v", pipelineValue)
	}

	// Test avg alias for mean
	avgResult, avgErr := evaluateExprProgram("avg([1, 2, 3, 4, 5])", scope)
	if avgErr != nil {
		t.Fatalf("avg alias failed: %v", avgErr)
	}

	avgNum, avgOK := toFloat64(avgResult)
	if !avgOK || avgNum != 3 {
		t.Fatalf("expected 3 from avg, got %#v", avgResult)
	}

	// Test native mean
	meanResult, meanErr := evaluateExprProgram("mean([1, 2, 3, 4, 5])", scope)
	if meanErr != nil {
		t.Fatalf("mean failed: %v", meanErr)
	}

	meanNum, meanOK := toFloat64(meanResult)
	if !meanOK || meanNum != 3 {
		t.Fatalf("expected 3 from mean, got %#v", meanResult)
	}
}

func TestEvaluateExprProgram_PipelineFunctionShorthand(t *testing.T) {
	scope := map[string]interface{}{}

	value, err := evaluateExprProgram("@a = [0, PI/2]; @a | map(sin)", scope)
	if err != nil {
		t.Fatalf("map shorthand failed: %v", err)
	}

	items, ok := value.([]interface{})
	if !ok || len(items) != 2 {
		t.Fatalf("expected 2 mapped values, got %#v", value)
	}

	first, firstOK := toFloat64(items[0])
	second, secondOK := toFloat64(items[1])
	if !firstOK || !secondOK {
		t.Fatalf("expected numeric mapped values, got %#v", items)
	}

	if math.Abs(first-0) > 1e-9 || math.Abs(second-1) > 1e-9 {
		t.Fatalf("expected [0, 1], got %#v", items)
	}
}

func TestEvaluateExprProgram_EachAliasForMap(t *testing.T) {
	scope := map[string]interface{}{}

	value, err := evaluateExprProgram("@a = [0, PI/2]; @a | each(sin)", scope)
	if err != nil {
		t.Fatalf("each shorthand failed: %v", err)
	}

	items, ok := value.([]interface{})
	if !ok || len(items) != 2 {
		t.Fatalf("expected 2 mapped values from each alias, got %#v", value)
	}

	first, firstOK := toFloat64(items[0])
	second, secondOK := toFloat64(items[1])
	if !firstOK || !secondOK {
		t.Fatalf("expected numeric values from each alias, got %#v", items)
	}

	if math.Abs(first-0) > 1e-9 || math.Abs(second-1) > 1e-9 {
		t.Fatalf("expected [0, 1] from each alias, got %#v", items)
	}
}

func TestEvaluateExprProgram_ArrayPipelineFunctions(t *testing.T) {
	scope := map[string]interface{}{}

	sortedValue, err := evaluateExprProgram("[3, 1, 2] | sort", scope)
	if err != nil {
		t.Fatalf("sort pipeline failed: %v", err)
	}

	sortedItems, ok := sortedValue.([]interface{})
	if !ok || len(sortedItems) != 3 {
		t.Fatalf("expected sorted array of 3 items, got %#v", sortedValue)
	}

	if first, _ := toFloat64(sortedItems[0]); first != 1 {
		t.Fatalf("expected sorted first value 1, got %#v", sortedItems[0])
	}
	if second, _ := toFloat64(sortedItems[1]); second != 2 {
		t.Fatalf("expected sorted second value 2, got %#v", sortedItems[1])
	}
	if third, _ := toFloat64(sortedItems[2]); third != 3 {
		t.Fatalf("expected sorted third value 3, got %#v", sortedItems[2])
	}

	reversedValue, reverseErr := evaluateExprProgram("[1, 2, 3] | reverse", scope)
	if reverseErr != nil {
		t.Fatalf("reverse pipeline failed: %v", reverseErr)
	}

	reversedItems, ok := reversedValue.([]interface{})
	if !ok || len(reversedItems) != 3 {
		t.Fatalf("expected reversed array of 3 items, got %#v", reversedValue)
	}

	if first, _ := toFloat64(reversedItems[0]); first != 3 {
		t.Fatalf("expected reverse first value 3, got %#v", reversedItems[0])
	}

	uniqValue, uniqErr := evaluateExprProgram("[1, 1, 2, 3, 3] | uniq", scope)
	if uniqErr != nil {
		t.Fatalf("uniq pipeline failed: %v", uniqErr)
	}

	uniqItems, ok := uniqValue.([]interface{})
	if !ok || len(uniqItems) != 3 {
		t.Fatalf("expected uniq array of 3 items, got %#v", uniqValue)
	}

	firstValue, firstErr := evaluateExprProgram("[9, 8, 7] | first", scope)
	if firstErr != nil {
		t.Fatalf("first pipeline failed: %v", firstErr)
	}
	if first, ok := toFloat64(firstValue); !ok || first != 9 {
		t.Fatalf("expected first value 9, got %#v", firstValue)
	}

	lastValue, lastErr := evaluateExprProgram("[9, 8, 7] | last", scope)
	if lastErr != nil {
		t.Fatalf("last pipeline failed: %v", lastErr)
	}
	if last, ok := toFloat64(lastValue); !ok || last != 7 {
		t.Fatalf("expected last value 7, got %#v", lastValue)
	}

	takeValue, takeErr := evaluateExprProgram("[9, 8, 7, 6] | take(2)", scope)
	if takeErr != nil {
		t.Fatalf("take pipeline failed: %v", takeErr)
	}

	takenItems, ok := takeValue.([]interface{})
	if !ok || len(takenItems) != 2 {
		t.Fatalf("expected take(2) array of 2 items, got %#v", takeValue)
	}
	if first, _ := toFloat64(takenItems[0]); first != 9 {
		t.Fatalf("expected take first value 9, got %#v", takenItems[0])
	}
	if second, _ := toFloat64(takenItems[1]); second != 8 {
		t.Fatalf("expected take second value 8, got %#v", takenItems[1])
	}
}

func TestEvaluateExprProgram_TakeCoercesIntegralFloatCount(t *testing.T) {
	scope := map[string]interface{}{}

	value, err := evaluateExprProgram("index_floor = floor(2.9); [10, 20, 30, 40] | take(index_floor)", scope)
	if err != nil {
		t.Fatalf("take with coerced float count failed: %v", err)
	}

	items, ok := value.([]interface{})
	if !ok || len(items) != 2 {
		t.Fatalf("expected 2 items after take(index_floor), got %#v", value)
	}

	first, firstOK := toFloat64(items[0])
	second, secondOK := toFloat64(items[1])
	if !firstOK || !secondOK || first != 10 || second != 20 {
		t.Fatalf("expected [10, 20], got %#v", items)
	}
}

func TestEvaluateExprProgram_TakeRejectsNonIntegralFloatCount(t *testing.T) {
	scope := map[string]interface{}{}

	_, err := evaluateExprProgram("[10, 20, 30] | take(1.5)", scope)
	if err == nil {
		t.Fatalf("expected take(1.5) to fail")
	}

	if !strings.Contains(strings.ToLower(err.Error()), "take expects an integer count") {
		t.Fatalf("expected integer-count error, got %v", err)
	}
}

func TestEvaluateExprProgram_ArrayFunctionTypedArgumentFlow(t *testing.T) {
	scope := map[string]interface{}{}

	// Desc sort order from variable should flow to sort(item, order).
	sortedDesc, sortErr := evaluateExprProgram("order = 'desc'; [1, 3, 2] | sort(order)", scope)
	if sortErr != nil {
		t.Fatalf("sort(order) failed: %v", sortErr)
	}

	sortedItems, ok := sortedDesc.([]interface{})
	if !ok || len(sortedItems) != 3 {
		t.Fatalf("expected sorted array, got %#v", sortedDesc)
	}
	if first, _ := toFloat64(sortedItems[0]); first != 3 {
		t.Fatalf("expected desc sort first value 3, got %#v", sortedItems[0])
	}

	// This mirrors the real world issue: floor() returns float64 and must still work for take().
	takeFromFloatExpr, takeErr := evaluateExprProgram("count_floor = floor(3.2); [10, 20, 30, 40] | take(count_floor)", scope)
	if takeErr != nil {
		t.Fatalf("take(count_floor) failed: %v", takeErr)
	}

	taken, ok := takeFromFloatExpr.([]interface{})
	if !ok || len(taken) != 3 {
		t.Fatalf("expected 3 taken items, got %#v", takeFromFloatExpr)
	}
}

func TestEvaluateExprProgram_TakeCoercionMatrix(t *testing.T) {
	tests := []struct {
		name        string
		expr        string
		expectedLen int
		wantErr     bool
	}{
		{
			name:        "int literal",
			expr:        "[1,2,3,4] | take(2)",
			expectedLen: 2,
		},
		{
			name:        "integral float literal",
			expr:        "[1,2,3,4] | take(2.0)",
			expectedLen: 2,
		},
		{
			name:        "integral float variable",
			expr:        "n = floor(2.8); [1,2,3,4] | take(n)",
			expectedLen: 2,
		},
		{
			name:        "direct call integral float",
			expr:        "take([1,2,3,4], floor(2.8))",
			expectedLen: 2,
		},
		{
			name:        "zero count",
			expr:        "[1,2,3] | take(0)",
			expectedLen: 0,
		},
		{
			name:        "negative count",
			expr:        "[1,2,3] | take(-3)",
			expectedLen: 0,
		},
		{
			name:        "non integral float",
			expr:        "[1,2,3] | take(1.2)",
			wantErr:     true,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			scope := map[string]interface{}{}
			value, err := evaluateExprProgram(tc.expr, scope)
			if tc.wantErr {
				if err == nil {
					t.Fatalf("expected error for expression %q", tc.expr)
				}
				if !strings.Contains(strings.ToLower(err.Error()), "take expects an integer count") {
					t.Fatalf("expected integer count error, got %v", err)
				}
				return
			}

			if err != nil {
				t.Fatalf("expression failed: %v", err)
			}

			items, ok := value.([]interface{})
			if !ok {
				t.Fatalf("expected array result, got %#v", value)
			}
			if len(items) != tc.expectedLen {
				t.Fatalf("expected %d items, got %d (%#v)", tc.expectedLen, len(items), items)
			}
		})
	}
}

func TestEvaluateExprProgram_ModuloWithVariableOperands(t *testing.T) {
	scope := map[string]interface{}{}

	value, err := evaluateExprProgram("a = 11; a % 5", scope)
	if err != nil {
		t.Fatalf("a %% 5 failed: %v", err)
	}

	n, ok := toFloat64(value)
	if !ok || n != 1 {
		t.Fatalf("expected 1 for a %% 5, got %#v", value)
	}

	value, err = evaluateExprProgram("a = 11; 5 % a", scope)
	if err != nil {
		t.Fatalf("5 %% a failed: %v", err)
	}

	n, ok = toFloat64(value)
	if !ok || n != 5 {
		t.Fatalf("expected 5 for 5 %% a, got %#v", value)
	}

	value, err = evaluateExprProgram("a = 17; b = 5; a % b", scope)
	if err != nil {
		t.Fatalf("a %% b failed: %v", err)
	}

	n, ok = toFloat64(value)
	if !ok || n != 2 {
		t.Fatalf("expected 2 for a %% b, got %#v", value)
	}
}

func TestEvaluateExprProgram_ModuloCoercesIntegralFloats(t *testing.T) {
	scope := map[string]interface{}{}

	value, err := evaluateExprProgram("a = floor(11.9); b = floor(3.9); a % b", scope)
	if err != nil {
		t.Fatalf("modulo with integral-float vars failed: %v", err)
	}

	n, ok := toFloat64(value)
	if !ok || n != 2 {
		t.Fatalf("expected 2 for floor-based modulo, got %#v", value)
	}
}

func TestEvaluateExprProgram_ModuloRejectsNonIntegralOperands(t *testing.T) {
	scope := map[string]interface{}{}

	_, err := evaluateExprProgram("a = 5.5; a % 2", scope)
	if err == nil {
		t.Fatalf("expected non-integral modulo to fail")
	}

	if !strings.Contains(strings.ToLower(err.Error()), "modulo expects integer operands") {
		t.Fatalf("expected integer-operand modulo error, got %v", err)
	}
}

func TestEvaluateExprProgram_MultilineBacktickBlock(t *testing.T) {
	scope := map[string]interface{}{}

	value, err := evaluateExprProgram("`@a = 2\n@b = 3\n@a + @b`", scope)
	if err != nil {
		t.Fatalf("multiline block failed: %v", err)
	}

	num, ok := toFloat64(value)
	if !ok || num != 5 {
		t.Fatalf("expected 5, got %#v", value)
	}
}

func TestEvaluateExprProgram_SupportsLineComments(t *testing.T) {
	scope := map[string]interface{}{}

	value, err := evaluateExprProgram("2 + 3 \" simple comment", scope)
	if err != nil {
		t.Fatalf("commented expression failed: %v", err)
	}

	num, ok := toFloat64(value)
	if !ok || num != 5 {
		t.Fatalf("expected 5 from commented expression, got %#v", value)
	}

	_, assignErr := evaluateExprProgram("@a = 10 \" keep for notes", scope)
	if assignErr != nil {
		t.Fatalf("commented assignment failed: %v", assignErr)
	}

	assigned, exists := scope["a"]
	if !exists {
		t.Fatalf("expected variable a to be assigned")
	}

	assignedNum, ok := toFloat64(assigned)
	if !ok || assignedNum != 10 {
		t.Fatalf("expected assigned value 10, got %#v", assigned)
	}
}

func TestEvaluateExprProgram_CommentOnlyIsNoOp(t *testing.T) {
	scope := map[string]interface{}{}

	value, err := evaluateExprProgram("\"comment only", scope)
	if err != nil {
		t.Fatalf("comment-only expression should not fail: %v", err)
	}
	if value != nil {
		t.Fatalf("expected nil value for comment-only expression, got %#v", value)
	}

	blockValue, blockErr := evaluateExprProgram("\" first\n\" second", scope)
	if blockErr != nil {
		t.Fatalf("comment-only multiline expression should not fail: %v", blockErr)
	}
	if blockValue != nil {
		t.Fatalf("expected nil value for comment-only multiline expression, got %#v", blockValue)
	}
}

func TestEvaluateExprProgram_TrigAndCommonMathFunctions(t *testing.T) {
	scope := map[string]interface{}{}

	value, err := evaluateExprProgram("sin(PI / 2) + cos(0) + sqrt(16) + pow(2, 3)", scope)
	if err != nil {
		t.Fatalf("math function evaluation failed: %v", err)
	}

	num, ok := toFloat64(value)
	if !ok {
		t.Fatalf("expected numeric result, got %T", value)
	}

	if math.Abs(num-14) > 1e-9 {
		t.Fatalf("expected 14, got %v", num)
	}
}

func TestEvaluateExprProgram_MinMaxHypotSignAndConstants(t *testing.T) {
	scope := map[string]interface{}{}

	value, err := evaluateExprProgram("max(1, 5, -2) + min([8, 3, 9]) + hypot(3, 4) + sign(-8) + LN2", scope)
	if err != nil {
		t.Fatalf("extended math function evaluation failed: %v", err)
	}

	num, ok := toFloat64(value)
	if !ok {
		t.Fatalf("expected numeric result, got %T", value)
	}

	expected := 5 + 3 + 5 - 1 + math.Ln2
	if math.Abs(num-expected) > 1e-9 {
		t.Fatalf("expected %v, got %v", expected, num)
	}
}

func TestEvaluateExprProgram_ExpandedMathConstants(t *testing.T) {
	scope := map[string]interface{}{}

	value, err := evaluateExprProgram("TAU + PHI + SQRTE + SQRTPI + SQRTPHI + SQRT1_2", scope)
	if err != nil {
		t.Fatalf("expanded constants evaluation failed: %v", err)
	}

	num, ok := toFloat64(value)
	if !ok {
		t.Fatalf("expected numeric result, got %T", value)
	}

	expected := 2*math.Pi + math.Phi + math.SqrtE + math.SqrtPi + math.SqrtPhi + 1/math.Sqrt2
	if math.Abs(num-expected) > 1e-9 {
		t.Fatalf("expected %v, got %v", expected, num)
	}
}

func TestEvaluateExprProgram_PreventsInternalNameReassignment(t *testing.T) {
	scope := map[string]interface{}{}

	blockedAssignments := []string{
		"pi = 30",
		"sin = 5",
		"sum = 9",
		"filter = 1",
		"map = 1",
		"each = 1",
		"item = 1",
		"findIndex = 1",
		"sortBy = 1",
		"true = 1",
	}

	for _, statement := range blockedAssignments {
		_, err := evaluateExprProgram(statement, scope)
		if err == nil {
			t.Fatalf("expected reassignment to fail for %q", statement)
		}

		if !strings.Contains(strings.ToLower(err.Error()), "cannot reassign internal name") {
			t.Fatalf("expected internal name reassignment error for %q, got %v", statement, err)
		}
	}

	if _, exists := scope["pi"]; exists {
		t.Fatalf("scope should not contain reassigned internal name")
	}
	if _, exists := scope["sin"]; exists {
		t.Fatalf("scope should not contain reassigned internal name")
	}

	value, evalErr := evaluateExprProgram("PI", scope)
	if evalErr != nil {
		t.Fatalf("constant should remain available after failed internal reassignment: %v", evalErr)
	}

	num, ok := toFloat64(value)
	if !ok || math.Abs(num-math.Pi) > 1e-9 {
		t.Fatalf("expected PI constant value, got %#v", value)
	}

	sinValue, sinErr := evaluateExprProgram("sin(PI/2)", scope)
	if sinErr != nil {
		t.Fatalf("function should remain available after failed internal reassignment: %v", sinErr)
	}

	sinNum, ok := toFloat64(sinValue)
	if !ok || math.Abs(sinNum-1) > 1e-9 {
		t.Fatalf("expected sin(PI/2) to be 1, got %#v", sinValue)
	}
}

func TestEvaluateExprProgram_RejectsFunctionValues(t *testing.T) {
	scope := map[string]interface{}{}

	_, err := evaluateExprProgram("sin", scope)
	if err == nil {
		t.Fatalf("expected bare function reference to fail")
	}

	if !strings.Contains(strings.ToLower(err.Error()), "function values are not supported") {
		t.Fatalf("expected function-value rejection error, got %v", err)
	}

	_, assignErr := evaluateExprProgram("f = sin", scope)
	if assignErr == nil {
		t.Fatalf("expected function assignment to fail")
	}

	if _, exists := scope["f"]; exists {
		t.Fatalf("scope should not keep function value assignment")
	}

	filterErrCase, filterErr := evaluateExprProgram("@a = [0, PI/2]; @a | filter(sin)", scope)
	if filterErr == nil {
		t.Fatalf("expected filter(sin) shorthand to fail boolean conversion, got %#v", filterErrCase)
	}

	if !strings.Contains(strings.ToLower(filterErr.Error()), "filter predicate must return true or false") {
		t.Fatalf("expected boolean predicate error for filter(sin), got %v", filterErr)
	}
}

func TestEvaluateExprProgram_RejectsNaNAndInf(t *testing.T) {
	scope := make(map[string]interface{})

	// asin domain is [-1, 1], so asin(2) produces NaN
	_, asinErr := evaluateExprProgram("@out = [1, 2] | map(asin)", scope)
	if asinErr == nil {
		t.Fatalf("expected NaN in array to be rejected")
	}

	if !strings.Contains(strings.ToLower(asinErr.Error()), "nan") {
		t.Fatalf("expected NaN rejection error, got %v", asinErr)
	}

	// acos domain is [-1, 1], so acos(2) produces NaN
	_, acosErr := evaluateExprProgram("@result = [-2, 0, 2] | map(acos)", scope)
	if acosErr == nil {
		t.Fatalf("expected NaN in array from acos to be rejected")
	}

	if !strings.Contains(strings.ToLower(acosErr.Error()), "nan") {
		t.Fatalf("expected NaN rejection error for acos, got %v", acosErr)
	}

	// log of negative or zero produces -Inf/NaN
	_, logErr := evaluateExprProgram("@data = [-1, 0, 1] | map(log)", scope)
	if logErr == nil {
		t.Fatalf("expected Inf/NaN in array from log to be rejected")
	}

	if !strings.Contains(strings.ToLower(logErr.Error()), "inf") && !strings.Contains(strings.ToLower(logErr.Error()), "nan") {
		t.Fatalf("expected Inf/NaN rejection error for log, got %v", logErr)
	}
}

func TestEvaluateExprProgram_IsCaseAgnostic(t *testing.T) {
	scope := map[string]interface{}{}

	_, err := evaluateExprProgram("@IncomeS = [4500, 5200, 3800, 6100]", scope)
	if err != nil {
		t.Fatalf("mixed-case assignment failed: %v", err)
	}

	value, err := evaluateExprProgram("@INCOMES | FiLtEr(# > 4000) | SuM", scope)
	if err != nil {
		t.Fatalf("case-agnostic pipeline evaluation failed: %v", err)
	}

	num, ok := toFloat64(value)
	if !ok {
		t.Fatalf("expected numeric result, got %T", value)
	}

	expected := 4500.0 + 5200.0 + 6100.0
	if math.Abs(num-expected) > 1e-9 {
		t.Fatalf("expected %v, got %v", expected, num)
	}

	mathValue, err := evaluateExprProgram("SiN(pI / 2) + sqRT(16) + tAu", scope)
	if err != nil {
		t.Fatalf("case-agnostic math evaluation failed: %v", err)
	}

	mathNum, ok := toFloat64(mathValue)
	if !ok {
		t.Fatalf("expected numeric math result, got %T", mathValue)
	}

	mathExpected := 1.0 + 4.0 + 2*math.Pi
	if math.Abs(mathNum-mathExpected) > 1e-9 {
		t.Fatalf("expected %v, got %v", mathExpected, mathNum)
	}

	if _, exists := scope["incomes"]; !exists {
		t.Fatalf("expected normalized lowercase variable key in scope")
	}
}
func TestEvaluateExprProgram_MathFunctionPipelineStage(t *testing.T) {
	tests := []struct {
		name     string
		expr     string
		expected float64
	}{
		{"ceil via pipeline", "3.2 | ceil", 4},
		{"floor via pipeline", "3.9 | floor", 3},
		{"round via pipeline", "3.5 | round", 4},
		{"abs via pipeline", "-5 | abs", 5},
		{"sqrt via pipeline", "9 | sqrt", 3},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			scope := map[string]interface{}{}
			val, err := evaluateExprProgram(tc.expr, scope)
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			n, ok := toFloat64(val)
			if !ok {
				t.Fatalf("expected number, got %T", val)
			}
			if math.Abs(n-tc.expected) > 1e-9 {
				t.Fatalf("expected %v, got %v", tc.expected, n)
			}
		})
	}
}

func TestEvaluateExprProgram_EnrichedErrors(t *testing.T) {
	tests := []struct {
		name    string
		expr    string
		wantMsg string
	}{
		{
			name:    "pipe inside arithmetic parens",
			expr:    "a = [1,2,3,4]; 0.9 * (a | count)",
			wantMsg: "pipe operator inside parentheses is not supported",
		},
		{
			name:    "pipe inside divisor parens",
			expr:    "a = [1,2,3]; 100 / (a | sum)",
			wantMsg: "pipe operator inside parentheses is not supported",
		},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			scope := map[string]interface{}{}
			_, err := evaluateExprProgram(tc.expr, scope)
			if err == nil {
				t.Fatalf("expected error for %q", tc.expr)
			}
			if !strings.Contains(err.Error(), tc.wantMsg) {
				t.Fatalf("expected %q in error, got: %v", tc.wantMsg, err)
			}
		})
	}
}

func TestEvaluateExprProgram_GroupByNotAvailable(t *testing.T) {
	scope := map[string]interface{}{}

	_, err := evaluateExprProgram("groupBy([1, 2, 3], #)", scope)
	if err == nil {
		t.Fatalf("expected groupBy(...) to be rejected")
	}
	if !strings.Contains(strings.ToLower(err.Error()), "groupby") || !strings.Contains(strings.ToLower(err.Error()), "not available") {
		t.Fatalf("expected not-available groupBy error, got %v", err)
	}

	_, stageErr := evaluateExprProgram("[1, 2, 3] | groupBy", scope)
	if stageErr == nil {
		t.Fatalf("expected pipeline stage groupBy to be rejected")
	}
	if !strings.Contains(strings.ToLower(stageErr.Error()), "unsupported pipeline stage") {
		t.Fatalf("expected unsupported pipeline stage error, got %v", stageErr)
	}
}

func TestEvaluateExprProgram_UniformRandom(t *testing.T) {
	scope := map[string]interface{}{}

	for i := 0; i < 50; i++ {
		value, err := evaluateExprProgram("uniform()", scope)
		if err != nil {
			t.Fatalf("uniform() failed: %v", err)
		}
		n, ok := toFloat64(value)
		if !ok {
			t.Fatalf("expected numeric result from uniform(), got %T", value)
		}
		if n < 0 || n >= 1 {
			t.Fatalf("uniform() out of range [0,1): %v", n)
		}
	}

	_, err := evaluateExprProgram("uniform(5)", scope)
	if err == nil {
		t.Fatalf("expected uniform(5) to fail because uniform() accepts no arguments")
	}
}

func TestEvaluateExprProgram_NormalRandom(t *testing.T) {
	scope := map[string]interface{}{}

	value, err := evaluateExprProgram("normal()", scope)
	if err != nil {
		t.Fatalf("normal() failed: %v", err)
	}
	n, ok := toFloat64(value)
	if !ok {
		t.Fatalf("expected numeric result from normal(), got %T", value)
	}
	if math.IsNaN(n) || math.IsInf(n, 0) {
		t.Fatalf("expected finite value from normal(), got %v", n)
	}

	_, err = evaluateExprProgram("normal(0)", scope)
	if err == nil {
		t.Fatalf("expected normal(0) to fail because normal() accepts no arguments")
	}
}

func TestRandomStateSnapshotRestore(t *testing.T) {
	app := NewApp()

	initial := app.CaptureRandomState()
	first := uniformExpr()

	app.RestoreRandomState(initial)
	replayed := uniformExpr()
	if first != replayed {
		t.Fatalf("expected restored random state to replay uniform value, got %v and %v", first, replayed)
	}

	mid := app.CaptureRandomState()
	next := uniformExpr()
	app.RestoreRandomState(mid)
	replayedNext := uniformExpr()
	if next != replayedNext {
		t.Fatalf("expected restored mid random state to replay uniform value, got %v and %v", next, replayedNext)
	}
}

func TestEvaluateExprProgram_BaseFormatters(t *testing.T) {
	tests := []struct {
		name     string
		expr     string
		expected string
	}{
		{"hex zero", "hex(0)", "0x0"},
		{"hex positive", "hex(255)", "0xff"},
		{"hex negative", "hex(-255)", "-0xff"},
		{"hex from hex literal", "hex(0xFF)", "0xff"},
		{"hex case insensitive", "HEX(16)", "0x10"},
		{"hex integral float", "hex(16.0)", "0x10"},
		{"hex negative zero float", "hex(-0.0)", "0x0"},
		{"hex from prior expr", "hex(floor(15.9) + 1)", "0x10"},
		{"hex pipeline", "255 | hex", "0xff"},
		{"hex uppercase pipeline", "0xFF | HEX", "0xff"},
		{"bin zero", "bin(0)", "0b0"},
		{"bin positive", "bin(6)", "0b110"},
		{"bin negative", "bin(-6)", "-0b110"},
		{"bin from bin literal", "bin(0b110)", "0b110"},
		{"bin integral float", "bin(6.0)", "0b110"},
		{"bin from prior expr", "bin(floor(6.9))", "0b110"},
		{"bin pipeline", "6 | bin", "0b110"},
		{"oct zero", "oct(0)", "0o0"},
		{"oct positive", "oct(18)", "0o22"},
		{"oct negative", "oct(-18)", "-0o22"},
		{"oct from oct literal", "oct(0o22)", "0o22"},
		{"oct integral float", "oct(18.0)", "0o22"},
		{"oct from prior expr", "oct(0b110 + 12)", "0o22"},
		{"oct pipeline", "18 | oct", "0o22"},
		{"mixed base arithmetic", "hex(0x10 + 0o10 + 0b10)", "0x1a"},
		{"modulo with hex left", "hex(0xFF % 16)", "0xf"},
		{"modulo with hex right", "hex(255 % 0x10)", "0xf"},
		{"modulo with hex both", "hex(0xFF % 0x10)", "0xf"},
		{"modulo with bin operands", "bin(0b111 % 0b10)", "0b1"},
		{"modulo with oct operands", "oct(0o22 % 0o10)", "0o2"},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			scope := map[string]interface{}{}
			val, err := evaluateExprProgram(tc.expr, scope)
			if err != nil {
				t.Fatalf("unexpected error for %q: %v", tc.expr, err)
			}
			got, ok := val.(string)
			if !ok {
				t.Fatalf("expected string result for %q, got %T (%#v)", tc.expr, val, val)
			}
			if got != tc.expected {
				t.Fatalf("expected %q for %q, got %q", tc.expected, tc.expr, got)
			}
		})
	}
}

func TestEvaluateExprProgram_BaseFormattersMapAndResponse(t *testing.T) {
	scope := map[string]interface{}{}

	val, err := evaluateExprProgram("[10, 15, 255] | map(hex)", scope)
	if err != nil {
		t.Fatalf("map(hex) failed: %v", err)
	}
	items, ok := val.([]interface{})
	if !ok || len(items) != 3 {
		t.Fatalf("expected 3 items, got %#v", val)
	}
	want := []string{"0xa", "0xf", "0xff"}
	for i, expected := range want {
		if got, ok := items[i].(string); !ok || got != expected {
			t.Fatalf("item %d: expected %q, got %#v", i, expected, items[i])
		}
	}

	app := NewApp()
	resp := app.EvaluateExprProgram("hex(255)", map[string]interface{}{}, angleUnitRad)
	if !resp.OK {
		t.Fatalf("expected OK response, got error: %s", resp.Error)
	}
	if resp.IsNumber {
		t.Fatalf("expected IsNumber=false for formatted hex string")
	}
	if resp.Value != "0xff" {
		t.Fatalf("expected Value=\"0xff\", got %#v", resp.Value)
	}

	// Verify MinInt64 and MaxInt64 boundaries without overflow.
	if got, err := formatIntBase("hex", int64(math.MinInt64), "0x", 16); err != nil || got != "-0x8000000000000000" {
		t.Fatalf("expected -0x8000000000000000 for MinInt64, got %q (err=%v)", got, err)
	}
	if got, err := formatIntBase("hex", int64(math.MaxInt64), "0x", 16); err != nil || got != "0x7fffffffffffffff" {
		t.Fatalf("expected 0x7fffffffffffffff for MaxInt64, got %q (err=%v)", got, err)
	}
}

func TestEvaluateExprProgram_BaseFormattersRejectInvalidInputs(t *testing.T) {
	tests := []struct {
		name    string
		expr    string
		wantMsg string
	}{
		{"hex non-integral float", "hex(1.5)", "hex expects an integer value"},
		{"bin non-integral float", "bin(2.25)", "bin expects an integer value"},
		{"oct non-integral float", "oct(3.1)", "oct expects an integer value"},
		{"hex string arg", "hex('abc')", "hex expects an integer value"},
		{"bin bool arg", "bin(true)", "bin expects an integer value"},
		{"oct list arg", "oct([1])", "oct expects an integer value"},
		{"hex pipeline non-integral", "1.5 | hex", "hex expects an integer value"},
		{"reassign hex", "hex = 5", "cannot reassign internal name"},
		{"reassign bin", "bin = 5", "cannot reassign internal name"},
		{"reassign oct", "oct = 5", "cannot reassign internal name"},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			scope := map[string]interface{}{}
			_, err := evaluateExprProgram(tc.expr, scope)
			if err == nil {
				t.Fatalf("expected error for %q", tc.expr)
			}
			if !strings.Contains(strings.ToLower(err.Error()), tc.wantMsg) {
				t.Fatalf("expected error containing %q for %q, got %v", tc.wantMsg, tc.expr, err)
			}
		})
	}
}

func TestEvaluateExprProgram_BaseLiteralCarryOverArithmetic(t *testing.T) {
	tests := []struct {
		name     string
		expr     string
		expected float64
	}{
		{"hex add", "0x16+1", 23},
		{"hex sub", "0x16-2", 20},
		{"hex mul", "0x16*2", 44},
		{"hex div", "0x16/2", 11},
		{"neg hex add", "-0xff+1", -254},
		{"neg hex zero add", "-0x0+1", 1},
		{"bin add", "0b110+1", 7},
		{"neg bin add", "-0b110+1", -5},
		{"oct add", "0o22+1", 19},
		{"neg oct add", "-0o22+1", -17},
	}

	app := NewApp()
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			resp := app.EvaluateExprProgram(tc.expr, map[string]interface{}{}, angleUnitRad)
			if !resp.OK {
				t.Fatalf("expected OK for %q, got error: %s", tc.expr, resp.Error)
			}
			if !resp.IsNumber {
				t.Fatalf("expected IsNumber=true for %q, got %T (%#v)", tc.expr, resp.Value, resp.Value)
			}
			if resp.NumberValue != tc.expected {
				t.Fatalf("expected %v for %q, got %v", tc.expected, tc.expr, resp.NumberValue)
			}
		})
	}
}

func assertNumericSliceEqual(t *testing.T, exprText string, got interface{}, want []float64) {
	t.Helper()
	items, err := toAnySlice(got)
	if err != nil {
		t.Fatalf("expected slice result for %q, got %T (%#v): %v", exprText, got, got, err)
	}
	if len(items) != len(want) {
		t.Fatalf("expected %d items for %q, got %d (%#v)", len(want), exprText, len(items), items)
	}
	for i, expected := range want {
		num, ok := toFloat64(items[i])
		if !ok || num != expected {
			t.Fatalf("item %d for %q: expected %v, got %#v", i, exprText, expected, items[i])
		}
	}
}

func assertAnySliceEqual(t *testing.T, exprText string, got interface{}, want []interface{}) {
	t.Helper()
	items, err := toAnySlice(got)
	if err != nil {
		t.Fatalf("expected slice result for %q, got %T (%#v): %v", exprText, got, got, err)
	}
	if len(items) != len(want) {
		t.Fatalf("expected %d items for %q, got %d (%#v)", len(want), exprText, len(items), items)
	}
	for i, expected := range want {
		if wantSlice, ok := expected.([]float64); ok {
			assertNumericSliceEqual(t, exprText, items[i], wantSlice)
			continue
		}
		if expected == nil {
			if items[i] != nil {
				t.Fatalf("item %d for %q: expected nil, got %#v", i, exprText, items[i])
			}
			continue
		}
		if wantNum, ok := toFloat64(expected); ok {
			gotNum, gotOK := toFloat64(items[i])
			if !gotOK || gotNum != wantNum {
				t.Fatalf("item %d for %q: expected %v, got %#v", i, exprText, expected, items[i])
			}
			continue
		}
		if items[i] != expected {
			t.Fatalf("item %d for %q: expected %#v, got %#v", i, exprText, expected, items[i])
		}
	}
}

// Phase 1 — Desired behavior: native expr-lang predicate functions in direct-call form.
//
// STATUS: All subtests below are currently skipped with "due to be implemented: ..."
// because preprocessExpr in expr_eval.go (L608-L685) currently:
//  1. Unconditionally rewrites '#' to "item" outside quotes (L636-L639), turning
//     expr-lang PointerNode references '#' and '#acc' into unknown names "item" / "itemacc".
//  2. Lowercases all identifiers (L659), breaking expr-lang's case-sensitive lookup for
//     camelCase predicate built-ins (findIndex, findLast, findLastIndex, sortBy) in
//     parser/parser.go (L29-L47, L604) and conf/config.go (L57-L58).
//  3. Unconditionally rewrites "count(" to "len(" (L666-L667), breaking 2-arg count(list, pred).
//  4. Runs rewriteModuloToFunction (L684), where scanOperandStartBackward/scanOperandEndForward
//     do not treat '#' as an operand token — Phase 2 must check '# % 2 == 0' once '#' is preserved.
//
// PHASE 2 INSTRUCTIONS (see docs/phase2-native-predicates.md):
//   - Implement canonical built-in casing, call-stack-scoped '#' preservation inside native
//     predicate argument slot 1 (not slot 0 or slot 2 of sortBy/reduce), and 1-arg-only
//     count -> len rewriting in expr_eval.go.
//   - Keep custom filterValue/mapValue/each pipelines and shorthand (e.g. map(sin)) intact.
//   - Remove the t.Skip(...) call in this test (and its siblings below) so all subtests run.
//   - Note: expr-lang v1.18.2 emits OpNil (nil, not -1) when find/findIndex/findLast/findLastIndex
//     find no match (compiler/compiler.go L1023-L1090).
func TestEvaluateExprProgram_NativePredicatesDirectCall(t *testing.T) {
	tests := []struct {
		name       string
		expr       string
		want       interface{}
		skipReason string
	}{
		{"all true", "all([10, 20, 30], # > 5)", true, "due to be implemented: preserve '#' inside native predicate arg slot (currently rewritten to 'item')"},
		{"all false", "all([10, 20, 30], # > 15)", false, "due to be implemented: preserve '#' inside native predicate arg slot (currently rewritten to 'item')"},
		{"all empty", "all([], # > 5)", true, "due to be implemented: preserve '#' inside native predicate arg slot (currently rewritten to 'item')"},
		{"any true", "any([1, 2, 3], # > 2)", true, "due to be implemented: preserve '#' inside native predicate arg slot (currently rewritten to 'item')"},
		{"any false", "any([1, 2, 3], # > 5)", false, "due to be implemented: preserve '#' inside native predicate arg slot (currently rewritten to 'item')"},
		{"any empty", "any([], # > 2)", false, "due to be implemented: preserve '#' inside native predicate arg slot (currently rewritten to 'item')"},
		{"one true", "one([1, 2, 3], # > 2)", true, "due to be implemented: preserve '#' inside native predicate arg slot (currently rewritten to 'item')"},
		{"one false multiple", "one([1, 2, 3], # > 1)", false, "due to be implemented: preserve '#' inside native predicate arg slot (currently rewritten to 'item')"},
		{"one empty", "one([], # > 1)", false, "due to be implemented: preserve '#' inside native predicate arg slot (currently rewritten to 'item')"},
		{"none true", "none([1, 2, 3], # > 5)", true, "due to be implemented: preserve '#' inside native predicate arg slot (currently rewritten to 'item')"},
		{"none false", "none([1, 2, 3], # > 2)", false, "due to be implemented: preserve '#' inside native predicate arg slot (currently rewritten to 'item')"},
		{"none empty", "none([], # > 2)", true, "due to be implemented: preserve '#' inside native predicate arg slot (currently rewritten to 'item')"},
		{"find match", "find([1, 2, 3, 4], # > 2)", 3.0, "due to be implemented: preserve '#' inside native predicate arg slot (currently rewritten to 'item')"},
		{"find no match", "find([1, 2, 3], # > 10)", nil, "due to be implemented: preserve '#' inside native predicate arg slot (currently rewritten to 'item')"},
		{"findIndex match", "findIndex([1, 2, 3, 4], # > 2)", 2.0, "due to be implemented: restore canonical casing 'findIndex' and preserve '#' in predicate slot"},
		{"findIndex no match", "findIndex([1, 2, 3], # > 10)", nil, "due to be implemented: restore canonical casing 'findIndex' and preserve '#' in predicate slot"},
		{"findLast match", "findLast([1, 2, 3, 4], # > 2)", 4.0, "due to be implemented: restore canonical casing 'findLast' and preserve '#' in predicate slot"},
		{"findLast no match", "findLast([1, 2, 3], # > 10)", nil, "due to be implemented: restore canonical casing 'findLast' and preserve '#' in predicate slot"},
		{"findLastIndex match", "findLastIndex([1, 2, 3, 4], # > 2)", 3.0, "due to be implemented: restore canonical casing 'findLastIndex' and preserve '#' in predicate slot"},
		{"findLastIndex no match", "findLastIndex([1, 2, 3], # > 10)", nil, "due to be implemented: restore canonical casing 'findLastIndex' and preserve '#' in predicate slot"},
		{"filter direct", "filter([1, 2, 3, 4], # > 2)", []float64{3, 4}, "due to be implemented: preserve '#' inside direct native filter() predicate slot"},
		{"map direct", "map([1, 2, 3], # * 2)", []float64{2, 4, 6}, "due to be implemented: preserve '#' inside direct native map() predicate slot"},
		{"count predicate", "count([1, 2, 3, 4], # > 2)", 2.0, "due to be implemented: only rewrite 1-arg count() to len() and preserve '#' in 2-arg count()"},
		{"count predicate modulo", "count([1, 2, 3, 4], # % 2 == 0)", 2.0, "due to be implemented: only rewrite 1-arg count() to len(), preserve '#', and support '#' operand in rewriteModuloToFunction"},
		{"sum predicate projection", "sum([1, 2, 3], # * 2)", 12.0, "due to be implemented: preserve '#' inside native sum() predicate slot"},
		{"sortBy default order", "sortBy([3, 1, 2], -#)", []float64{3, 2, 1}, "due to be implemented: restore canonical casing 'sortBy' and preserve '#' in predicate slot"},
		{"sortBy desc order", "sortBy([10, 2, 30], #, 'desc')", []float64{30, 10, 2}, "due to be implemented: restore canonical casing 'sortBy' and preserve '#' only in arg slot 1"},
		{"reduce with initial value", "reduce([1, 2, 3, 4], #acc + #, 0)", 10.0, "due to be implemented: preserve '#' and '#acc' inside native reduce() predicate slot (currently 'item'/'itemacc')"},
		{"reduce without initial value", "reduce([1, 2, 3, 4], #acc + #)", 10.0, "due to be implemented: preserve '#' and '#acc' inside native reduce() predicate slot (currently 'item'/'itemacc')"},
		{"reduce empty with initial value", "reduce([], #acc + #, 42)", 42.0, "due to be implemented: preserve '#' and '#acc' inside native reduce() predicate slot (currently 'item'/'itemacc')"},
		{"case insensitive findIndex", "FINDINDEX([1, 2, 3, 4], # > 2)", 2.0, "due to be implemented: restore canonical casing 'findIndex' and preserve '#' in predicate slot"},
		{"case insensitive findLastIndex", "FiNdLaStInDeX([1, 2, 3, 4], # > 2)", 3.0, "due to be implemented: restore canonical casing 'findLastIndex' and preserve '#' in predicate slot"},
		{"case insensitive sortBy", "SoRtBy([3, 1, 2], -#)", []float64{3, 2, 1}, "due to be implemented: restore canonical casing 'sortBy' and preserve '#' in predicate slot"},
		{"case insensitive all", "AlL([10, 20], # > 5)", true, "due to be implemented: preserve '#' inside native predicate arg slot (currently rewritten to 'item')"},
		{"variable and prior expr threshold", "xs = [1, 2, 3, 4]; threshold = floor(2.9); findIndex(xs, # > threshold)", 2.0, "due to be implemented: restore canonical casing 'findIndex' and preserve '#' in predicate slot"},
		{"hash inside quoted string", "find(['a', '#', 'b'], # == '#')", "#", "due to be implemented: preserve '#' inside native predicate arg slot while keeping quoted '#' literal"},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			if tc.skipReason != "" {
				t.Skip(tc.skipReason)
			}
			scope := map[string]interface{}{}
			got, err := evaluateExprProgram(tc.expr, scope)
			if err != nil {
				t.Fatalf("unexpected error for %q: %v", tc.expr, err)
			}
			switch want := tc.want.(type) {
			case nil:
				if got != nil {
					t.Fatalf("expected nil for %q, got %#v", tc.expr, got)
				}
			case bool:
				if got != want {
					t.Fatalf("expected %v for %q, got %#v", want, tc.expr, got)
				}
			case float64:
				num, ok := toFloat64(got)
				if !ok || num != want {
					t.Fatalf("expected %v for %q, got %#v", want, tc.expr, got)
				}
			case string:
				if got != want {
					t.Fatalf("expected %q for %q, got %#v", want, tc.expr, got)
				}
			case []float64:
				assertNumericSliceEqual(t, tc.expr, got, want)
			default:
				t.Fatalf("unhandled expected type %T", tc.want)
			}
		})
	}
}

// Phase 1 — Desired behavior: native expr-lang predicate functions in pipeline form.
//
// STATUS: All subtests below are currently skipped with "due to be implemented: ...".
// applyPipelineStage (expr_eval.go L395-L403) rewrites "list | fn(args)" into
// "fn(item, args)". Today preprocessExpr turns '#' in args into "item" (same variable name
// as the list!), producing errors like "invalid operation: > (mismatched types []interface {} and int)",
// lowercases camelCase names, rewrites count->len, and turns '#acc' into 'itemacc'.
//
// Note: custom filter(...), map(...), and each(...) stages are handled earlier in
// applyPipelineStage (L380-L393) and MUST stay intact (see CustomPipelinesPreserved below).
// Remove skipReason / t.Skip once Phase 2 is implemented (see docs/phase2-native-predicates.md).
func TestEvaluateExprProgram_NativePredicatesPipelineForm(t *testing.T) {
	tests := []struct {
		name       string
		expr       string
		want       interface{}
		skipReason string
	}{
		{"all pipeline", "[10, 20, 30] | all(# > 5)", true, "due to be implemented: preserve '#' in native predicate arg slot when piped via applyPipelineStage"},
		{"any pipeline", "[1, 2, 3] | any(# > 2)", true, "due to be implemented: preserve '#' in native predicate arg slot when piped via applyPipelineStage"},
		{"one pipeline", "[1, 2, 3] | one(# > 2)", true, "due to be implemented: preserve '#' in native predicate arg slot when piped via applyPipelineStage"},
		{"none pipeline", "[1, 2, 3] | none(# > 5)", true, "due to be implemented: preserve '#' in native predicate arg slot when piped via applyPipelineStage"},
		{"find pipeline", "[1, 2, 3, 4] | find(# > 2)", 3.0, "due to be implemented: preserve '#' in native predicate arg slot when piped via applyPipelineStage"},
		{"findIndex pipeline", "[1, 2, 3, 4] | findIndex(# > 2)", 2.0, "due to be implemented: restore canonical casing 'findIndex' and preserve '#' when piped"},
		{"findLast pipeline", "[1, 2, 3, 4] | findLast(# > 2)", 4.0, "due to be implemented: restore canonical casing 'findLast' and preserve '#' when piped"},
		{"findLastIndex pipeline", "[1, 2, 3, 4] | findLastIndex(# > 2)", 3.0, "due to be implemented: restore canonical casing 'findLastIndex' and preserve '#' when piped"},
		{"count predicate pipeline", "[1, 2, 3, 4] | count(# > 2)", 2.0, "due to be implemented: only rewrite 1-arg count() to len() and preserve '#' when piped"},
		{"sum predicate pipeline", "[1, 2, 3] | sum(# * 2)", 12.0, "due to be implemented: preserve '#' in native sum() predicate slot when piped"},
		{"sortBy default pipeline", "[3, 1, 2] | sortBy(-#)", []float64{3, 2, 1}, "due to be implemented: restore canonical casing 'sortBy' and preserve '#' when piped"},
		{"sortBy desc pipeline", "[10, 2, 30] | sortBy(#, 'desc')", []float64{30, 10, 2}, "due to be implemented: restore canonical casing 'sortBy' and preserve '#' only in arg slot 1 when piped"},
		{"reduce pipeline", "[1, 2, 3, 4] | reduce(#acc + #, 0)", 10.0, "due to be implemented: preserve '#' and '#acc' in native reduce() predicate slot when piped"},
		{"case insensitive findIndex pipeline", "[1, 2, 3, 4] | FINDINDEX(# > 2)", 2.0, "due to be implemented: restore canonical casing 'findIndex' and preserve '#' when piped"},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			if tc.skipReason != "" {
				t.Skip(tc.skipReason)
			}
			scope := map[string]interface{}{}
			got, err := evaluateExprProgram(tc.expr, scope)
			if err != nil {
				t.Fatalf("unexpected error for %q: %v", tc.expr, err)
			}
			switch want := tc.want.(type) {
			case bool:
				if got != want {
					t.Fatalf("expected %v for %q, got %#v", want, tc.expr, got)
				}
			case float64:
				num, ok := toFloat64(got)
				if !ok || num != want {
					t.Fatalf("expected %v for %q, got %#v", want, tc.expr, got)
				}
			case []float64:
				assertNumericSliceEqual(t, tc.expr, got, want)
			default:
				t.Fatalf("unhandled expected type %T", tc.want)
			}
		})
	}
}

// Phase 1 — Desired behavior: nested custom/native predicates and outer # scoping.
//
// STATUS: All subtests below are currently skipped with "due to be implemented: ...".
// These test the call/argument-stack scoping contract required in Phase 2:
//   - Outer '#' belonging to custom filterValue/mapValue MUST still rewrite to "item".
//   - Inner '#' inside arg slot 1 of a native predicate (any, findIndex, reduce, ...)
//     MUST stay '#' (and '#acc' stay '#acc').
//   - Optional non-predicate arg slot 2 of reduce/sortBy MUST revert to the parent frame's
//     scoping so an outer custom map/filter '#' still rewrites to "item", while non-predicate
//     calls inside arg slot 1 (e.g. abs(#)) inherit '#' preservation from their parent frame.
//
// Remove the t.Skip(...) calls once Phase 2 is implemented (see docs/phase2-native-predicates.md).
func TestEvaluateExprProgram_NestedPredicatesAndOuterHash(t *testing.T) {
	t.Run("custom filter wrapping native any", func(t *testing.T) {
		t.Skip("due to be implemented: rewrite outer '#' in custom filter to 'item' while preserving inner '#' in any(..., # > 0)")
		got, err := evaluateExprProgram("[[-1, 2], [-3, -4], [0, 5]] | filter(any(#, # > 0))", map[string]interface{}{})
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		assertAnySliceEqual(t, "filter(any(#, # > 0))", got, []interface{}{
			[]float64{-1, 2},
			[]float64{0, 5},
		})
	})

	t.Run("custom map wrapping native findIndex", func(t *testing.T) {
		t.Skip("due to be implemented: restore canonical casing 'findIndex', rewrite outer '#' to 'item', and preserve inner '#' in arg slot 1")
		got, err := evaluateExprProgram("[[1, 2], [1, 5, 3], [0]] | map(findIndex(#, # > 2))", map[string]interface{}{})
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		assertAnySliceEqual(t, "map(findIndex(#, # > 2))", got, []interface{}{nil, 1.0, nil})
	})

	t.Run("custom map wrapping reduce whose 3rd arg uses outer hash", func(t *testing.T) {
		t.Skip("due to be implemented: preserve '#'/'#acc' only in reduce arg slot 1 and rewrite outer '#' in arg slot 2 to 'item'")
		got, err := evaluateExprProgram("[1, 2, 3] | map(reduce([10, 20], #acc + #, #))", map[string]interface{}{})
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		assertNumericSliceEqual(t, "map(reduce([10, 20], #acc + #, #))", got, []float64{31, 32, 33})
	})

	t.Run("native all wrapping native any", func(t *testing.T) {
		t.Skip("due to be implemented: preserve '#' across nested native predicate calls")
		got, err := evaluateExprProgram("all([[1, -2], [3, -4]], any(#, # > 0))", map[string]interface{}{})
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if got != true {
			t.Fatalf("expected true, got %#v", got)
		}
	})
}

// Phase 1 — Existing behavior: custom pipelines and 1-arg count must remain intact.
//
// STATUS: ALL 7 subtests currently PASS and MUST keep passing during and after Phase 2.
// Do NOT skip or weaken these assertions when refactoring preprocessExpr.
func TestEvaluateExprProgram_CustomPipelinesPreserved(t *testing.T) {
	t.Run("map expression", func(t *testing.T) {
		got, err := evaluateExprProgram("[1, 2, 3] | map(# * 2)", map[string]interface{}{})
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		assertNumericSliceEqual(t, "map(# * 2)", got, []float64{2, 4, 6})
	})

	t.Run("each expression", func(t *testing.T) {
		got, err := evaluateExprProgram("[1, 2, 3] | each(# + 10)", map[string]interface{}{})
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		assertNumericSliceEqual(t, "each(# + 10)", got, []float64{11, 12, 13})
	})

	t.Run("chained filter map sum", func(t *testing.T) {
		got, err := evaluateExprProgram("[1, 2, 3, 4] | filter(# > 1) | map(# * 10) | sum", map[string]interface{}{})
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if num, ok := toFloat64(got); !ok || num != 90 {
			t.Fatalf("expected 90, got %#v", got)
		}
	})

	t.Run("custom filter modulo", func(t *testing.T) {
		got, err := evaluateExprProgram("[1, 2, 3, 4] | filter(# % 2 == 0) | count", map[string]interface{}{})
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if num, ok := toFloat64(got); !ok || num != 2 {
			t.Fatalf("expected 2, got %#v", got)
		}
	})

	t.Run("hash inside quoted string in custom filter", func(t *testing.T) {
		got, err := evaluateExprProgram("['#', 'a'] | filter(# == '#') | count", map[string]interface{}{})
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if num, ok := toFloat64(got); !ok || num != 1 {
			t.Fatalf("expected 1, got %#v", got)
		}
	})

	t.Run("count single arg direct and pipeline", func(t *testing.T) {
		for _, expr := range []string{"count([10, 20, 30])", "COUNT([10, 20, 30])", "[10, 20, 30] | count"} {
			got, err := evaluateExprProgram(expr, map[string]interface{}{})
			if err != nil {
				t.Fatalf("unexpected error for %q: %v", expr, err)
			}
			if num, ok := toFloat64(got); !ok || num != 3 {
				t.Fatalf("expected 3 for %q, got %#v", expr, got)
			}
		}
	})

	t.Run("map shorthand abs", func(t *testing.T) {
		got, err := evaluateExprProgram("[-1, 2] | map(abs)", map[string]interface{}{})
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		assertNumericSliceEqual(t, "map(abs)", got, []float64{1, 2})
	})
}

// Phase 1 — Non-goals & rejections: things that must stay blocked or return errors.
//
// STATUS: 9 of 11 subtests currently PASS and guard existing rejection contracts.
// The 2 skipped subtests currently fail for the wrong error reason:
//   - "reduce empty without initial value": fails with "unknown name itemacc" instead of
//     expr-lang's "reduce of empty array with no initial value" until '#acc' is preserved.
//   - "pipe inside parens rejected": currently fails with "unknown name item" on len(item > 1)
//     instead of the enriched pipe-inside-parens error.
//     OPEN DECISION FOR PHASE 2 (see docs/phase2-native-predicates.md): once 2-arg count()
//     and '#' are preserved, expr-lang natively allows '|' inside parentheses when the RHS is
//     a call. Confirm whether Phase 2 should explicitly reject '|' inside parens before
//     expr.Compile OR update this test to allow native call pipes while keeping bare-stage
//     pipes (e.g. "0.9 * (a | count)" in TestEvaluateExprProgram_EnrichedErrors) rejected.
func TestEvaluateExprProgram_PredicateNonGoalsAndRejections(t *testing.T) {
	tests := []struct {
		name       string
		expr       string
		wantMsg    string
		skipReason string
	}{
		{"groupBy direct blocked", "groupBy([1, 2, 3], # % 2 == 0)", "not available", ""},
		{"groupBy pipeline blocked", "[1, 2, 3] | groupBy(# % 2 == 0)", "unsupported pipeline stage", ""},
		{"reduce empty without initial value", "reduce([], #acc + #)", "empty array", "due to be implemented: preserve '#acc'/'#' so expr-lang returns 'reduce of empty array with no initial value' instead of 'unknown name itemacc'"},
		{"reassign all blocked", "all = 5", "cannot reassign internal name", ""},
		{"reassign reduce blocked", "reduce = 5", "cannot reassign internal name", ""},
		{"reassign findIndex blocked", "findIndex = 5", "cannot reassign internal name", ""},
		{"reassign sortBy blocked", "sortBy = 5", "cannot reassign internal name", ""},
		{"bare findIndex rejected", "findIndex", "", ""},
		{"count zero args rejected", "count()", "", ""},
		{"pipe inside parens rejected", "0.9 * ([1, 2, 3] | count(# > 1))", "pipe operator inside parentheses is not supported", "due to be implemented: resolve Phase 2 pipe-in-parens policy (currently fails with 'unknown name item' on len(item > 1))"},
		{"non-bool predicate rejected", "all([1, 2, 3], 'yes')", "", ""},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			if tc.skipReason != "" {
				t.Skip(tc.skipReason)
			}
			got, err := evaluateExprProgram(tc.expr, map[string]interface{}{})
			if err == nil {
				t.Fatalf("expected error for %q, got %#v", tc.expr, got)
			}
			if tc.wantMsg != "" && !strings.Contains(strings.ToLower(err.Error()), tc.wantMsg) {
				t.Fatalf("expected error containing %q for %q, got: %v", tc.wantMsg, tc.expr, err)
			}
		})
	}
}

func TestEvaluateExprProgram_ToDegAndToRad(t *testing.T) {
	tests := []struct {
		name string
		expr string
		want float64
	}{
		{"toDeg PI", "toDeg(PI)", 180},
		{"toDeg lowercase", "todeg(PI / 2)", 90},
		{"toDeg uppercase", "TODEG(0)", 0},
		{"toDeg negative", "toDeg(-PI)", -180},
		{"toDeg pipeline", "PI | toDeg", 180},
		{"toRad 180", "toRad(180)", math.Pi},
		{"toRad lowercase", "torad(90)", math.Pi / 2},
		{"toRad zero", "toRad(0)", 0},
		{"toRad negative", "toRad(-45)", -math.Pi / 4},
		{"toRad pipeline", "180 | toRad", math.Pi},
		{"sin of toRad in rad mode", "sin(toRad(30))", 0.5},
		{"prior expr arg", "a = 90 + 90; toRad(a)", math.Pi},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got, err := evaluateExprProgramWithAngleUnit(tc.expr, map[string]interface{}{}, angleUnitRad)
			if err != nil {
				t.Fatalf("unexpected error for %q: %v", tc.expr, err)
			}
			f, ok := toFloat64(got)
			if !ok {
				t.Fatalf("expected numeric result for %q, got %#v", tc.expr, got)
			}
			if math.Abs(f-tc.want) > 1e-12 {
				t.Fatalf("for %q got %.15g, want %.15g", tc.expr, f, tc.want)
			}
		})
	}

	t.Run("map shorthand toRad", func(t *testing.T) {
		got, err := evaluateExprProgramWithAngleUnit("[0, 90, 180] | map(toRad)", map[string]interface{}{}, angleUnitRad)
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		items, ok := got.([]interface{})
		if !ok || len(items) != 3 {
			t.Fatalf("expected 3 items, got %#v", got)
		}
		expected := []float64{0, math.Pi / 2, math.Pi}
		for i, want := range expected {
			f, ok := toFloat64(items[i])
			if !ok || math.Abs(f-want) > 1e-12 {
				t.Fatalf("item %d: got %#v, want %.15g", i, items[i], want)
			}
		}
	})

	t.Run("direct list pipe on converters", func(t *testing.T) {
		gotHex, err := evaluateExprProgramWithAngleUnit("1..3 | hex", map[string]interface{}{}, angleUnitRad)
		if err != nil {
			t.Fatalf("1..3 | hex failed: %v", err)
		}
		hexItems, ok := gotHex.([]interface{})
		if !ok || len(hexItems) != 3 || hexItems[0] != "0x1" || hexItems[1] != "0x2" || hexItems[2] != "0x3" {
			t.Fatalf("unexpected 1..3 | hex result: %#v", gotHex)
		}

		gotBin, err := evaluateExprProgramWithAngleUnit("1..3 | bin", map[string]interface{}{}, angleUnitRad)
		if err != nil {
			t.Fatalf("1..3 | bin failed: %v", err)
		}
		binItems, ok := gotBin.([]interface{})
		if !ok || len(binItems) != 3 || binItems[0] != "0b1" || binItems[1] != "0b10" || binItems[2] != "0b11" {
			t.Fatalf("unexpected 1..3 | bin result: %#v", gotBin)
		}

		gotOct, err := evaluateExprProgramWithAngleUnit("[8, 16] | oct", map[string]interface{}{}, angleUnitRad)
		if err != nil {
			t.Fatalf("[8, 16] | oct failed: %v", err)
		}
		octItems, ok := gotOct.([]interface{})
		if !ok || len(octItems) != 2 || octItems[0] != "0o10" || octItems[1] != "0o20" {
			t.Fatalf("unexpected [8, 16] | oct result: %#v", gotOct)
		}

		gotRad, err := evaluateExprProgramWithAngleUnit("[0, 90, 180] | toRad", map[string]interface{}{}, angleUnitRad)
		if err != nil {
			t.Fatalf("[0, 90, 180] | toRad failed: %v", err)
		}
		radItems, ok := gotRad.([]interface{})
		if !ok || len(radItems) != 3 {
			t.Fatalf("unexpected [0, 90, 180] | toRad result: %#v", gotRad)
		}
		for i, want := range []float64{0, math.Pi / 2, math.Pi} {
			f, ok := toFloat64(radItems[i])
			if !ok || math.Abs(f-want) > 1e-12 {
				t.Fatalf("toRad item %d: got %#v, want %.15g", i, radItems[i], want)
			}
		}

		gotDeg, err := evaluateExprProgramWithAngleUnit("[0, PI] | toDeg", map[string]interface{}{}, angleUnitRad)
		if err != nil {
			t.Fatalf("[0, PI] | toDeg failed: %v", err)
		}
		degItems, ok := gotDeg.([]interface{})
		if !ok || len(degItems) != 2 {
			t.Fatalf("unexpected [0, PI] | toDeg result: %#v", gotDeg)
		}
		for i, want := range []float64{0, 180} {
			f, ok := toFloat64(degItems[i])
			if !ok || math.Abs(f-want) > 1e-12 {
				t.Fatalf("toDeg item %d: got %#v, want %.15g", i, degItems[i], want)
			}
		}

		if _, err := evaluateExprProgramWithAngleUnit("[1, 1.5] | hex", map[string]interface{}{}, angleUnitRad); err == nil {
			t.Fatalf("expected error for non-integral float in list pipe [1, 1.5] | hex")
		}

		chainedList, err := evaluateExprProgramWithAngleUnit("1..3 | hex | bin", map[string]interface{}{}, angleUnitRad)
		if err != nil {
			t.Fatalf("1..3 | hex | bin failed: %v", err)
		}
		chainedItems, ok := chainedList.([]interface{})
		if !ok || len(chainedItems) != 3 || chainedItems[0] != "0b1" || chainedItems[1] != "0b10" || chainedItems[2] != "0b11" {
			t.Fatalf("unexpected 1..3 | hex | bin result: %#v", chainedList)
		}

		chainedNeg, err := evaluateExprProgramWithAngleUnit("-255 | hex | bin", map[string]interface{}{}, angleUnitRad)
		if err != nil {
			t.Fatalf("-255 | hex | bin failed: %v", err)
		}
		if chainedNeg != "-0b11111111" {
			t.Fatalf("expected -0b11111111, got %#v", chainedNeg)
		}

		// Assigned base-formatted values remain numeric in scope while displaying in base format.
		scope := map[string]interface{}{}
		assignedDisplay, err := evaluateExprProgramWithAngleUnit("a = hex(10)", scope, angleUnitRad)
		if err != nil {
			t.Fatalf("a = hex(10) failed: %v", err)
		}
		if assignedDisplay != "0xa" {
			t.Fatalf("expected display value \"0xa\", got %#v", assignedDisplay)
		}
		added, err := evaluateExprProgramWithAngleUnit("a + 1", scope, angleUnitRad)
		if err != nil {
			t.Fatalf("a + 1 after a = hex(10) failed: %v", err)
		}
		if f, ok := toFloat64(added); !ok || f != 11 {
			t.Fatalf("expected 11, got %#v", added)
		}

		inlineSum, err := evaluateExprProgramWithAngleUnit("a = hex(10); a + 1", map[string]interface{}{}, angleUnitRad)
		if err != nil {
			t.Fatalf("a = hex(10); a + 1 failed: %v", err)
		}
		if f, ok := toFloat64(inlineSum); !ok || f != 11 {
			t.Fatalf("expected 11, got %#v", inlineSum)
		}

		listSum, err := evaluateExprProgramWithAngleUnit("a = 1..3 | hex; a | sum", map[string]interface{}{}, angleUnitRad)
		if err != nil {
			t.Fatalf("a = 1..3 | hex; a | sum failed: %v", err)
		}
		if f, ok := toFloat64(listSum); !ok || f != 6 {
			t.Fatalf("expected 6, got %#v", listSum)
		}
	})

	t.Run("reserved names cannot be reassigned", func(t *testing.T) {
		for _, expr := range []string{"toDeg = 5", "toRad = 5"} {
			if _, err := evaluateExprProgramWithAngleUnit(expr, map[string]interface{}{}, angleUnitDeg); err == nil {
				t.Fatalf("expected error reassigning reserved name in %q", expr)
			}
		}
	})
}

func TestEvaluateExprProgram_AngleUnitModes(t *testing.T) {
	degTests := []struct {
		name string
		expr string
		want float64
	}{
		{"sin 0 exact", "sin(0)", 0},
		{"sin 30", "sin(30)", 0.5},
		{"sin 90 exact", "sin(90)", 1},
		{"sin 180 exact", "sin(180)", 0},
		{"sin 270 exact", "sin(270)", -1},
		{"sin 360 exact", "sin(360)", 0},
		{"sin -180 exact", "sin(-180)", 0},
		{"cos 0 exact", "cos(0)", 1},
		{"cos 60", "cos(60)", 0.5},
		{"cos 90 exact", "cos(90)", 0},
		{"cos 180 exact", "cos(180)", -1},
		{"cos 270 exact", "cos(270)", 0},
		{"tan 0 exact", "tan(0)", 0},
		{"tan 45 exact", "tan(45)", 1},
		{"tan 135 exact", "tan(135)", -1},
		{"tan 180 exact", "tan(180)", 0},
		{"asin 0.5", "asin(0.5)", 30},
		{"acos 0.5", "acos(0.5)", 60},
		{"atan 1", "atan(1)", 45},
		{"atan2 1,1", "atan2(1, 1)", 45},
		{"atan2 0,-1", "atan2(0, -1)", 180},
		{"variable in deg mode", "a = 30; sin(a)", 0.5},
	}

	for _, tc := range degTests {
		t.Run("deg "+tc.name, func(t *testing.T) {
			got, err := evaluateExprProgramWithAngleUnit(tc.expr, map[string]interface{}{}, angleUnitDeg)
			if err != nil {
				t.Fatalf("unexpected error for %q: %v", tc.expr, err)
			}
			f, ok := toFloat64(got)
			if !ok {
				t.Fatalf("expected numeric result for %q, got %#v", tc.expr, got)
			}
			if math.Abs(f-tc.want) > 1e-12 {
				t.Fatalf("for %q got %.15g, want %.15g", tc.expr, f, tc.want)
			}
		})
	}

	t.Run("deg exact zero has no negative sign bit", func(t *testing.T) {
		got, err := evaluateExprProgramWithAngleUnit("sin(-180)", map[string]interface{}{}, angleUnitDeg)
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		f, _ := toFloat64(got)
		if f != 0 || math.Signbit(f) {
			t.Fatalf("expected +0 for sin(-180), got %g (signbit=%v)", f, math.Signbit(f))
		}
	})

	t.Run("deg tan undefined at 90 and 270", func(t *testing.T) {
		for _, expr := range []string{"tan(90)", "tan(270)", "tan(-90)"} {
			if _, err := evaluateExprProgramWithAngleUnit(expr, map[string]interface{}{}, angleUnitDeg); err == nil {
				t.Fatalf("expected error for %q in deg mode", expr)
			} else if !strings.Contains(strings.ToLower(err.Error()), "undefined") {
				t.Fatalf("expected undefined tangent error for %q, got: %v", expr, err)
			}
		}
	})

	t.Run("deg pipeline shorthand and explicit map", func(t *testing.T) {
		for _, expr := range []string{"[0, 90, 180] | map(sin)", "[0, 90, 180] | map(sin(#))"} {
			got, err := evaluateExprProgramWithAngleUnit(expr, map[string]interface{}{}, angleUnitDeg)
			if err != nil {
				t.Fatalf("unexpected error for %q: %v", expr, err)
			}
			items, ok := got.([]interface{})
			if !ok || len(items) != 3 {
				t.Fatalf("expected 3 items for %q, got %#v", expr, got)
			}
			expected := []float64{0, 1, 0}
			for i, want := range expected {
				f, ok := toFloat64(items[i])
				if !ok || math.Abs(f-want) > 1e-12 {
					t.Fatalf("%q item %d: got %#v, want %g", expr, i, items[i], want)
				}
			}
		}
	})

	t.Run("hyperbolic functions unaffected by deg mode", func(t *testing.T) {
		for _, expr := range []string{"sinh(1)", "cosh(1)", "tanh(1)", "asinh(1)", "acosh(2)", "atanh(0.5)"} {
			radVal, err := evaluateExprProgramWithAngleUnit(expr, map[string]interface{}{}, angleUnitRad)
			if err != nil {
				t.Fatalf("rad error for %q: %v", expr, err)
			}
			degVal, err := evaluateExprProgramWithAngleUnit(expr, map[string]interface{}{}, angleUnitDeg)
			if err != nil {
				t.Fatalf("deg error for %q: %v", expr, err)
			}
			rf, _ := toFloat64(radVal)
			df, _ := toFloat64(degVal)
			if rf != df {
				t.Fatalf("expected %q to match across modes: rad=%.15g deg=%.15g", expr, rf, df)
			}
		}
	})

	t.Run("empty or unknown angle unit defaults to rad", func(t *testing.T) {
		for _, unit := range []string{"", "grad", "RAD"} {
			got, err := evaluateExprProgramWithAngleUnit("sin(PI / 2)", map[string]interface{}{}, unit)
			if err != nil {
				t.Fatalf("unexpected error for unit %q: %v", unit, err)
			}
			f, _ := toFloat64(got)
			if math.Abs(f-1) > 1e-12 {
				t.Fatalf("for unit %q got %.15g, want 1", unit, f)
			}
		}
	})

	t.Run("rad mode accepts integer variables and map(#)", func(t *testing.T) {
		got, err := evaluateExprProgramWithAngleUnit("a = 0; sin(a) + cos(a)", map[string]interface{}{}, angleUnitRad)
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		f, _ := toFloat64(got)
		if math.Abs(f-1) > 1e-12 {
			t.Fatalf("expected 1, got %.15g", f)
		}

		mapped, err := evaluateExprProgramWithAngleUnit("[0, 1] | map(atan2(#, 1))", map[string]interface{}{}, angleUnitRad)
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		items, ok := mapped.([]interface{})
		if !ok || len(items) != 2 {
			t.Fatalf("expected 2 items, got %#v", mapped)
		}
		f0, _ := toFloat64(items[0])
		f1, _ := toFloat64(items[1])
		if math.Abs(f0) > 1e-12 || math.Abs(f1-math.Pi/4) > 1e-12 {
			t.Fatalf("unexpected mapped values: %v, %v", f0, f1)
		}
	})
}
