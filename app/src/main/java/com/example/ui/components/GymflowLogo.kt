package com.example.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Fill
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.ui.theme.ElectricLime

/**
 * Official FLOW Logotype Composable based directly on the official brand artwork "Logo Gymflow 4.png".
 * Renders the geometric "FLOW" wordmark with the rounded 'F', curved 'L', split-stencil 'O', and wave 'W' with energy dot.
 */
@Composable
fun FlowBrandLogo(
    modifier: Modifier = Modifier,
    height: Dp = 38.dp,
    tint: Color = ElectricLime
) {
    val aspectRatio = 3.3f
    val width = height * aspectRatio

    Box(
        modifier = modifier
            .width(width)
            .height(height),
        contentAlignment = Alignment.Center
    ) {
        Canvas(modifier = Modifier.size(width, height)) {
            drawFlowOfficialWordmark(
                offsetX = 0f,
                offsetY = 0f,
                width = size.width,
                height = size.height,
                fillColor = tint
            )
        }
    }
}

/**
 * Official Gymflow Logo - Vertical Version (for Hero, Login Screen, Splash & Modal Dialogs)
 */
@Composable
fun GymflowVerticalLogo(
    modifier: Modifier = Modifier,
    showSlogan: Boolean = true,
    slogan: String = "Tu gimnasio, en tu bolsillo",
    scale: Float = 1.0f,
    tint: Color = ElectricLime,
    textColor: Color = Color(0xFFE2E2E8),
    showBadge: Boolean = false
) {
    Column(
        modifier = modifier,
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        if (showBadge) {
            Image(
                painter = painterResource(id = R.drawable.ic_gymflow_logo),
                contentDescription = "Gymflow Logo Badge",
                modifier = Modifier
                    .size((56 * scale).dp)
                    .padding(bottom = (8 * scale).dp)
            )
        }

        FlowBrandLogo(
            height = (48 * scale).dp,
            modifier = Modifier.padding(horizontal = (8 * scale).dp),
            tint = tint
        )

        if (showSlogan) {
            Spacer(modifier = Modifier.height((10 * scale).dp))
            Text(
                text = slogan,
                style = MaterialTheme.typography.bodyLarge.copy(
                    fontWeight = FontWeight.SemiBold,
                    fontSize = (15 * scale).sp,
                    letterSpacing = 0.3.sp
                ),
                color = textColor
            )
        }
    }
}

/**
 * Official Gymflow Logo - Horizontal Version (for TopBar, Headers, Nav, Wide Cards)
 */
@Composable
fun GymflowHorizontalLogo(
    modifier: Modifier = Modifier,
    height: Dp = 28.dp,
    tint: Color = ElectricLime
) {
    FlowBrandLogo(
        modifier = modifier,
        height = height,
        tint = tint
    )
}

// -------------------------------------------------------------------------------------------------
// Vector Drawing Implementation matching "Logo Gymflow 4.png"
// -------------------------------------------------------------------------------------------------

private fun DrawScope.drawFlowOfficialWordmark(
    offsetX: Float,
    offsetY: Float,
    width: Float,
    height: Float,
    fillColor: Color
) {
    val totalW = width
    val totalH = height

    // Letter bounds relative to total width
    val fWidth = totalW * 0.24f
    val lWidth = totalW * 0.20f
    val oWidth = totalW * 0.22f
    val wWidth = totalW * 0.28f

    val gapFL = totalW * 0.02f
    val gapLO = totalW * 0.02f
    val gapOW = totalW * 0.02f

    // 1. --- LETTER 'F' ---
    // Solid thick F with rounded top-left corner
    val fX = offsetX
    val fPath = Path().apply {
        val radius = totalH * 0.35f
        moveTo(fX, offsetY + totalH)
        lineTo(fX, offsetY + radius)
        // Top-left round corner
        arcTo(
            rect = Rect(fX, offsetY, fX + radius * 2, offsetY + radius * 2),
            startAngleDegrees = 180f,
            sweepAngleDegrees = 90f,
            forceMoveTo = false
        )
        // Top bar
        lineTo(fX + fWidth, offsetY)
        lineTo(fX + fWidth, offsetY + totalH * 0.24f)
        lineTo(fX + fWidth * 0.38f, offsetY + totalH * 0.24f)
        // Gap to middle bar
        lineTo(fX + fWidth * 0.38f, offsetY + totalH * 0.44f)
        lineTo(fX + fWidth * 0.92f, offsetY + totalH * 0.44f)
        lineTo(fX + fWidth * 0.92f, offsetY + totalH * 0.68f)
        lineTo(fX + fWidth * 0.38f, offsetY + totalH * 0.68f)
        // Stem to bottom
        lineTo(fX + fWidth * 0.38f, offsetY + totalH)
        close()
    }
    drawPath(path = fPath, color = fillColor, style = Fill)

    // 2. --- LETTER 'L' ---
    // Thick L with rounded bottom-left corner
    val lX = fX + fWidth + gapFL
    val lPath = Path().apply {
        val radius = totalH * 0.35f
        moveTo(lX, offsetY)
        lineTo(lX + lWidth * 0.38f, offsetY)
        lineTo(lX + lWidth * 0.38f, offsetY + totalH - radius)
        // Bottom-left curve
        arcTo(
            rect = Rect(
                lX,
                offsetY + totalH - radius * 2,
                lX + radius * 2,
                offsetY + totalH
            ),
            startAngleDegrees = 90f,
            sweepAngleDegrees = 90f,
            forceMoveTo = false
        )
        lineTo(lX, offsetY)
        close()
    }
    val lFull = Path().apply {
        val radius = totalH * 0.35f
        moveTo(lX, offsetY)
        lineTo(lX + lWidth * 0.38f, offsetY)
        lineTo(lX + lWidth * 0.38f, offsetY + totalH * 0.76f)
        lineTo(lX + lWidth, offsetY + totalH * 0.76f)
        lineTo(lX + lWidth, offsetY + totalH)
        lineTo(lX + radius, offsetY + totalH)
        arcTo(
            rect = Rect(lX, offsetY + totalH - radius * 2, lX + radius * 2, offsetY + totalH),
            startAngleDegrees = 90f,
            sweepAngleDegrees = 90f,
            forceMoveTo = false
        )
        lineTo(lX, offsetY)
        close()
    }
    drawPath(path = lFull, color = fillColor, style = Fill)

    // 3. --- LETTER 'O' ---
    // Stencil split-capsule: Left half and Right half
    val oX = lX + lWidth + gapLO
    val splitGap = totalW * 0.015f
    val halfOWidth = (oWidth - splitGap) / 2f
    val oOuterR = totalH * 0.35f
    val oInnerR = totalH * 0.18f

    // Left Half of 'O'
    val oLeft = Path().apply {
        moveTo(oX + halfOWidth, offsetY)
        lineTo(oX + oOuterR, offsetY)
        arcTo(
            rect = Rect(oX, offsetY, oX + oOuterR * 2, offsetY + oOuterR * 2),
            startAngleDegrees = 270f,
            sweepAngleDegrees = -90f,
            forceMoveTo = false
        )
        lineTo(oX, offsetY + totalH - oOuterR)
        arcTo(
            rect = Rect(oX, offsetY + totalH - oOuterR * 2, oX + oOuterR * 2, offsetY + totalH),
            startAngleDegrees = 180f,
            sweepAngleDegrees = -90f,
            forceMoveTo = false
        )
        lineTo(oX + halfOWidth, offsetY + totalH)
        lineTo(oX + halfOWidth, offsetY + totalH * 0.76f)
        lineTo(oX + halfOWidth - oInnerR, offsetY + totalH * 0.76f)
        arcTo(
            rect = Rect(
                oX + halfOWidth - oInnerR * 2,
                offsetY + totalH * 0.24f,
                oX + halfOWidth,
                offsetY + totalH * 0.76f
            ),
            startAngleDegrees = 90f,
            sweepAngleDegrees = 90f,
            forceMoveTo = false
        )
        lineTo(oX + halfOWidth, offsetY + totalH * 0.24f)
        close()
    }
    drawPath(path = oLeft, color = fillColor, style = Fill)

    // Right Half of 'O'
    val oRightX = oX + halfOWidth + splitGap
    val oRight = Path().apply {
        moveTo(oRightX, offsetY)
        lineTo(oRightX + halfOWidth - oOuterR, offsetY)
        arcTo(
            rect = Rect(
                oRightX + halfOWidth - oOuterR * 2,
                offsetY,
                oRightX + halfOWidth,
                offsetY + oOuterR * 2
            ),
            startAngleDegrees = 270f,
            sweepAngleDegrees = 90f,
            forceMoveTo = false
        )
        lineTo(oRightX + halfOWidth, offsetY + totalH - oOuterR)
        arcTo(
            rect = Rect(
                oRightX + halfOWidth - oOuterR * 2,
                offsetY + totalH - oOuterR * 2,
                oRightX + halfOWidth,
                offsetY + totalH
            ),
            startAngleDegrees = 0f,
            sweepAngleDegrees = 90f,
            forceMoveTo = false
        )
        lineTo(oRightX, offsetY + totalH)
        lineTo(oRightX, offsetY + totalH * 0.76f)
        lineTo(oRightX + oInnerR, offsetY + totalH * 0.76f)
        arcTo(
            rect = Rect(
                oRightX,
                offsetY + totalH * 0.24f,
                oRightX + oInnerR * 2,
                offsetY + totalH * 0.76f
            ),
            startAngleDegrees = 90f,
            sweepAngleDegrees = -90f,
            forceMoveTo = false
        )
        lineTo(oRightX, offsetY + totalH * 0.24f)
        close()
    }
    drawPath(path = oRight, color = fillColor, style = Fill)

    // 4. --- LETTER 'W' (Fluid wave monogram) ---
    val wX = oRightX + halfOWidth + gapOW
    val wPath = Path().apply {
        // Fluid continuous path matching the logo's wave
        moveTo(wX, offsetY + totalH * 0.05f)
        cubicTo(
            wX + wWidth * 0.05f, offsetY + totalH * 0.05f,
            wX + wWidth * 0.14f, offsetY + totalH * 0.25f,
            wX + wWidth * 0.17f, offsetY + totalH * 0.65f
        )
        cubicTo(
            wX + wWidth * 0.19f, offsetY + totalH * 0.95f,
            wX + wWidth * 0.38f, offsetY + totalH * 0.95f,
            wX + wWidth * 0.44f, offsetY + totalH * 0.60f
        )
        cubicTo(
            wX + wWidth * 0.48f, offsetY + totalH * 0.25f,
            wX + wWidth * 0.60f, offsetY + totalH * 0.05f,
            wX + wWidth * 0.74f, offsetY + totalH * 0.25f
        )
        cubicTo(
            wX + wWidth * 0.82f, offsetY + totalH * 0.40f,
            wX + wWidth * 0.88f, offsetY + totalH * 0.65f,
            wX + wWidth * 0.88f, offsetY + totalH * 0.75f
        )
        // Thickness return loop
        lineTo(wX + wWidth * 0.72f, offsetY + totalH * 0.75f)
        cubicTo(
            wX + wWidth * 0.72f, offsetY + totalH * 0.50f,
            wX + wWidth * 0.66f, offsetY + totalH * 0.35f,
            wX + wWidth * 0.58f, offsetY + totalH * 0.35f
        )
        cubicTo(
            wX + wWidth * 0.50f, offsetY + totalH * 0.35f,
            wX + wWidth * 0.44f, offsetY + totalH * 0.65f,
            wX + wWidth * 0.40f, offsetY + totalH * 0.98f
        )
        cubicTo(
            wX + wWidth * 0.35f, offsetY + totalH * 1.15f,
            wX + wWidth * 0.10f, offsetY + totalH * 1.15f,
            wX + wWidth * 0.05f, offsetY + totalH * 0.75f
        )
        lineTo(wX, offsetY + totalH * 0.05f)
        close()
    }
    
    // Draw robust wave 'W'
    val wavePath = Path().apply {
        val wStemW = totalH * 0.22f
        val halfStem = wStemW / 2f
        
        moveTo(wX, offsetY + totalH * 0.04f)
        lineTo(wX + wStemW * 0.9f, offsetY + totalH * 0.04f)
        cubicTo(
            wX + wStemW * 0.9f, offsetY + totalH * 0.45f,
            wX + wWidth * 0.22f, offsetY + totalH * 0.98f,
            wX + wWidth * 0.36f, offsetY + totalH * 0.98f
        )
        cubicTo(
            wX + wWidth * 0.48f, offsetY + totalH * 0.98f,
            wX + wWidth * 0.50f, offsetY + totalH * 0.45f,
            wX + wWidth * 0.58f, offsetY + totalH * 0.15f
        )
        cubicTo(
            wX + wWidth * 0.64f, offsetY + totalH * 0.04f,
            wX + wWidth * 0.74f, offsetY + totalH * 0.04f,
            wX + wWidth * 0.80f, offsetY + totalH * 0.20f
        )
        lineTo(wX + wWidth * 0.95f, offsetY + totalH * 0.68f)
        lineTo(wX + wWidth * 0.80f, offsetY + totalH * 0.75f)
        lineTo(wX + wWidth * 0.70f, offsetY + totalH * 0.35f)
        cubicTo(
            wX + wWidth * 0.66f, offsetY + totalH * 0.24f,
            wX + wWidth * 0.60f, offsetY + totalH * 0.24f,
            wX + wWidth * 0.56f, offsetY + totalH * 0.42f
        )
        cubicTo(
            wX + wWidth * 0.48f, offsetY + totalH * 0.80f,
            wX + wWidth * 0.42f, offsetY + totalH * 1.05f,
            wX + wWidth * 0.30f, offsetY + totalH * 1.05f
        )
        cubicTo(
            wX + wWidth * 0.16f, offsetY + totalH * 1.05f,
            wX + wWidth * 0.06f, offsetY + totalH * 0.65f,
            wX, offsetY + totalH * 0.04f
        )
        close()
    }
    drawPath(path = wavePath, color = fillColor, style = Fill)

    // 5. --- ENERGY DOT ---
    // Circular dot positioned right above the top-right arm of W
    val dotRadius = totalH * 0.12f
    val dotCenterX = wX + wWidth * 0.90f
    val dotCenterY = offsetY + totalH * 0.12f

    drawCircle(
        color = fillColor,
        radius = dotRadius,
        center = Offset(dotCenterX, dotCenterY)
    )
}
