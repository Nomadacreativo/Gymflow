package com.example.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathFillType
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Fill
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.theme.ElectricLime

/**
 * Official Gymflow Logo - Vertical Version (for Hero, Login Screen, Splash & Modal Dialogs)
 * Consists of "GYM" (outlined geometric white font) on top, and "FLOW" (solid electric lime font) on bottom,
 * followed by the official slogan "Tu gimnasio, en tu bolsillo".
 */
@Composable
fun GymflowVerticalLogo(
    modifier: Modifier = Modifier,
    showSlogan: Boolean = true,
    slogan: String = "Tu gimnasio, en tu bolsillo",
    scale: Float = 1.0f
) {
    Column(
        modifier = modifier,
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        // Vertical Logo Canvas rendering the exact geometric letters
        Box(
            modifier = Modifier
                .width((240 * scale).dp)
                .height((116 * scale).dp),
            contentAlignment = Alignment.Center
        ) {
            Canvas(modifier = Modifier.size((240 * scale).dp, (116 * scale).dp)) {
                val w = size.width
                val h = size.height
                val rowHeight = h * 0.48f

                // --- ROW 1: "GYM" (Outlined White) ---
                drawGymWordOutlined(
                    offsetX = 0f,
                    offsetY = 0f,
                    width = w,
                    height = rowHeight,
                    strokeColor = Color.White,
                    strokeWidth = 3.5f * scale
                )

                // --- ROW 2: "FLOW" (Solid Electric Lime) ---
                drawFlowWordSolid(
                    offsetX = 0f,
                    offsetY = h * 0.52f,
                    width = w,
                    height = rowHeight,
                    fillColor = ElectricLime
                )
            }
        }

        if (showSlogan) {
            Spacer(modifier = Modifier.height((18 * scale).dp))
            Text(
                text = slogan,
                style = MaterialTheme.typography.bodyLarge.copy(
                    fontWeight = FontWeight.Medium,
                    fontSize = (15 * scale).sp,
                    letterSpacing = 0.3.sp
                ),
                color = Color(0xFFE2E2E8)
            )
        }
    }
}

/**
 * Official Gymflow Logo - Horizontal Version (for TopBar, Headers, Nav, Wide Cards)
 * Consists of "GYM" (outlined white font) on the left and "FLOW" (solid electric lime font) on the right.
 */
@Composable
fun GymflowHorizontalLogo(
    modifier: Modifier = Modifier,
    height: Dp = 32.dp
) {
    val width = height * 3.6f
    Box(
        modifier = modifier
            .width(width)
            .height(height),
        contentAlignment = Alignment.CenterStart
    ) {
        Canvas(modifier = Modifier.size(width, height)) {
            val w = size.width
            val h = size.height
            val halfW = w * 0.48f

            // Left Part: "GYM" outlined white
            drawGymWordOutlined(
                offsetX = 0f,
                offsetY = h * 0.05f,
                width = halfW,
                height = h * 0.9f,
                strokeColor = Color.White,
                strokeWidth = 2.4f
            )

            // Right Part: "FLOW" solid electric lime
            drawFlowWordSolid(
                offsetX = w * 0.50f,
                offsetY = h * 0.05f,
                width = w * 0.50f,
                height = h * 0.9f,
                fillColor = ElectricLime
            )
        }
    }
}

// -------------------------------------------------------------------------------------------------
// Vector Drawing Helper Functions for Geometric Typography
// -------------------------------------------------------------------------------------------------

private fun DrawScope.drawGymWordOutlined(
    offsetX: Float,
    offsetY: Float,
    width: Float,
    height: Float,
    strokeColor: Color,
    strokeWidth: Float
) {
    val stroke = Stroke(
        width = strokeWidth,
        cap = StrokeCap.Round,
        join = StrokeJoin.Round
    )

    val letterW = width * 0.30f
    val gap = width * 0.05f

    // --- Letter 'G' ---
    val gX = offsetX
    val gPath = Path().apply {
        val corner = height * 0.35f
        moveTo(gX + letterW, offsetY + corner)
        // Top curve
        arcTo(
            rect = Rect(gX, offsetY, gX + letterW, offsetY + height * 0.7f),
            startAngleDegrees = 0f,
            sweepAngleDegrees = -180f,
            forceMoveTo = false
        )
        // Left down
        lineTo(gX, offsetY + height - corner)
        // Bottom curve
        arcTo(
            rect = Rect(gX, offsetY + height * 0.3f, gX + letterW, offsetY + height),
            startAngleDegrees = 180f,
            sweepAngleDegrees = -180f,
            forceMoveTo = false
        )
        // Right up to middle
        lineTo(gX + letterW, offsetY + height * 0.52f)
        // Inward bar
        lineTo(gX + letterW * 0.48f, offsetY + height * 0.52f)
    }
    drawPath(path = gPath, color = strokeColor, style = stroke)

    // --- Letter 'Y' ---
    val yX = offsetX + letterW + gap
    val yPath = Path().apply {
        // Left arm
        moveTo(yX + letterW * 0.15f, offsetY)
        cubicTo(
            yX + letterW * 0.15f, offsetY + height * 0.35f,
            yX + letterW * 0.35f, offsetY + height * 0.50f,
            yX + letterW * 0.50f, offsetY + height * 0.55f
        )
        // Right arm
        moveTo(yX + letterW * 0.85f, offsetY)
        cubicTo(
            yX + letterW * 0.85f, offsetY + height * 0.35f,
            yX + letterW * 0.65f, offsetY + height * 0.50f,
            yX + letterW * 0.50f, offsetY + height * 0.55f
        )
        // Central stem
        lineTo(yX + letterW * 0.50f, offsetY + height)
    }
    drawPath(path = yPath, color = strokeColor, style = stroke)

    // --- Letter 'M' ---
    val mX = offsetX + (letterW + gap) * 2
    val mPath = Path().apply {
        // Left leg
        moveTo(mX + letterW * 0.08f, offsetY + height)
        lineTo(mX + letterW * 0.08f, offsetY + height * 0.32f)
        // First arch
        arcTo(
            rect = Rect(mX + letterW * 0.08f, offsetY, mX + letterW * 0.54f, offsetY + height * 0.64f),
            startAngleDegrees = 180f,
            sweepAngleDegrees = 180f,
            forceMoveTo = false
        )
        // Middle leg
        lineTo(mX + letterW * 0.54f, offsetY + height)
        // Second arch
        moveTo(mX + letterW * 0.54f, offsetY + height * 0.32f)
        arcTo(
            rect = Rect(mX + letterW * 0.54f, offsetY, mX + letterW, offsetY + height * 0.64f),
            startAngleDegrees = 180f,
            sweepAngleDegrees = 180f,
            forceMoveTo = false
        )
        // Right leg
        lineTo(mX + letterW, offsetY + height)
    }
    drawPath(path = mPath, color = strokeColor, style = stroke)
}

private fun DrawScope.drawFlowWordSolid(
    offsetX: Float,
    offsetY: Float,
    width: Float,
    height: Float,
    fillColor: Color
) {
    val letterW = width * 0.22f
    val gap = width * 0.035f

    // --- Letter 'F' ---
    val fX = offsetX
    val fPath = Path().apply {
        val corner = height * 0.28f
        // Top rounded bar
        moveTo(fX, offsetY + height)
        lineTo(fX, offsetY + corner)
        arcTo(
            rect = Rect(fX, offsetY, fX + corner * 2, offsetY + corner * 2),
            startAngleDegrees = 180f,
            sweepAngleDegrees = 90f,
            forceMoveTo = false
        )
        lineTo(fX + letterW, offsetY)
        lineTo(fX + letterW, offsetY + height * 0.22f)
        lineTo(fX + letterW * 0.42f, offsetY + height * 0.22f)
        lineTo(fX + letterW * 0.42f, offsetY + height * 0.44f)
        lineTo(fX + letterW * 0.90f, offsetY + height * 0.44f)
        lineTo(fX + letterW * 0.90f, offsetY + height * 0.64f)
        lineTo(fX + letterW * 0.42f, offsetY + height * 0.64f)
        lineTo(fX + letterW * 0.42f, offsetY + height)
        close()
    }
    drawPath(path = fPath, color = fillColor, style = Fill)

    // --- Letter 'L' ---
    val lX = offsetX + letterW + gap
    val lPath = Path().apply {
        val corner = height * 0.28f
        moveTo(lX, offsetY)
        lineTo(lX + letterW * 0.42f, offsetY)
        lineTo(lX + letterW * 0.42f, offsetY + height - corner)
        arcTo(
            rect = Rect(lX + letterW * 0.42f - corner, offsetY + height - corner * 2, lX + letterW * 0.42f + corner, offsetY + height),
            startAngleDegrees = 180f,
            sweepAngleDegrees = -90f,
            forceMoveTo = false
        )
        lineTo(lX + letterW, offsetY + height)
        lineTo(lX + letterW, offsetY + height - height * 0.22f)
        lineTo(lX + letterW * 0.42f, offsetY + height - height * 0.22f)
        lineTo(lX, offsetY + height)
        close()
    }
    // Simple robust L shape
    val lPathClean = Path().apply {
        moveTo(lX, offsetY)
        lineTo(lX + letterW * 0.40f, offsetY)
        lineTo(lX + letterW * 0.40f, offsetY + height * 0.76f)
        lineTo(lX + letterW, offsetY + height * 0.76f)
        lineTo(lX + letterW, offsetY + height)
        lineTo(lX, offsetY + height)
        close()
    }
    drawPath(path = lPathClean, color = fillColor, style = Fill)

    // --- Letter 'O' (Split pill shape) ---
    val oX = offsetX + (letterW + gap) * 2
    val oHalfW = (letterW - gap * 0.4f) / 2f

    // Left half
    val oLeft = Path().apply {
        val r = CornerRadius(oHalfW, oHalfW)
        addRoundRect(
            RoundRect(
                left = oX,
                top = offsetY,
                right = oX + oHalfW,
                bottom = offsetY + height,
                topLeftCornerRadius = r,
                bottomLeftCornerRadius = r,
                topRightCornerRadius = CornerRadius.Zero,
                bottomRightCornerRadius = CornerRadius.Zero
            )
        )
    }
    drawPath(path = oLeft, color = fillColor, style = Fill)

    // Right half
    val oRight = Path().apply {
        val r = CornerRadius(oHalfW, oHalfW)
        addRoundRect(
            RoundRect(
                left = oX + oHalfW + gap * 0.4f,
                top = offsetY,
                right = oX + letterW,
                bottom = offsetY + height,
                topLeftCornerRadius = CornerRadius.Zero,
                bottomLeftCornerRadius = CornerRadius.Zero,
                topRightCornerRadius = r,
                bottomRightCornerRadius = r
            )
        )
    }
    drawPath(path = oRight, color = fillColor, style = Fill)

    // --- Letter 'W' & Dot ---
    val wX = offsetX + (letterW + gap) * 3
    val wPath = Path().apply {
        moveTo(wX, offsetY)
        lineTo(wX + letterW * 0.26f, offsetY)
        lineTo(wX + letterW * 0.36f, offsetY + height * 0.68f)
        lineTo(wX + letterW * 0.50f, offsetY + height * 0.28f)
        lineTo(wX + letterW * 0.64f, offsetY + height * 0.68f)
        lineTo(wX + letterW * 0.74f, offsetY)
        lineTo(wX + letterW, offsetY)
        lineTo(wX + letterW * 0.78f, offsetY + height)
        lineTo(wX + letterW * 0.50f, offsetY + height * 0.46f)
        lineTo(wX + letterW * 0.22f, offsetY + height)
        close()
    }
    drawPath(path = wPath, color = fillColor, style = Fill)

    // Energy Dot above top-right of 'W'
    val dotRadius = letterW * 0.12f
    drawCircle(
        color = fillColor,
        radius = dotRadius,
        center = Offset(wX + letterW + dotRadius * 0.8f, offsetY + dotRadius * 1.2f)
    )
}
